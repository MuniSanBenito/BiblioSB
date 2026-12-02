// Listado GET: texto, temas (Algunos/Todos) y nombres de temas en la tabla.
import { relationId } from '@/app/(frontend)/panel/materiales/catalog'
import { payload } from '@/lib/payload/server'
import { MaterialesPager } from '@/ui/molecules/materiales-pager/materiales-pager'
import { MaterialesSearchForm } from '@/ui/molecules/materiales-search-form/materiales-search-form'
import { MaterialesTable } from '@/ui/organisms/materiales-table/materiales-table'
import Link from 'next/link'
import type { Where } from 'payload'
import styles from './page.module.css'

type SearchParams = Promise<{
  q?: string
  page?: string
  limit?: string
  tema?: string | string[]
  temasModo?: string
}>

const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

function parsePage(raw: string | undefined) {
  const value = Number(raw)
  if (Number.isInteger(value) && value >= 1) return value
  return 1
}

function parseLimit(raw: string | undefined) {
  const value = Number(raw)
  if (Number.isInteger(value) && value >= 1 && value <= MAX_LIMIT) return value
  return DEFAULT_LIMIT
}

function parseTemasModo(raw: string | undefined) {
  return raw === 'todos' ? 'todos' : 'algunos'
}

function parseTemaIds(raw: string | string[] | undefined, allowed: Set<string>) {
  const list = raw == null ? [] : Array.isArray(raw) ? raw : [raw]
  const seen = new Set<string>()
  const ids: string[] = []

  for (const id of list) {
    if (!allowed.has(id) || seen.has(id)) continue
    seen.add(id)
    ids.push(id)
  }

  return ids
}

function materialesWhere(
  q: string,
  temaIds: string[],
  temasModo: 'algunos' | 'todos',
): Where | undefined {
  const and: Where[] = []

  if (q) {
    const or: Where[] = [
      { titulo: { contains: q } },
      { autor: { contains: q } },
      { signatura: { contains: q } },
    ]

    if (/^\d+$/.test(q)) {
      or.push({ numero_registro: { equals: Number(q) } })
    }

    and.push({ or })
  }

  if (temaIds.length === 1 || (temaIds.length > 1 && temasModo === 'algunos')) {
    and.push({ temas: { in: temaIds } })
  } else if (temaIds.length > 1) {
    and.push({
      and: temaIds.map((id) => ({ temas: { in: [id] } })),
    })
  }

  if (and.length === 0) return undefined
  if (and.length === 1) return and[0]
  return { and }
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const page = parsePage(params.page)
  const limit = parseLimit(params.limit)
  const temasModo = parseTemasModo(params.temasModo)

  const temasActivos = await payload.find({
    collection: 'temas',
    depth: 0,
    limit: 500,
    sort: 'nombre',
    overrideAccess: true,
    where: { activo: { not_equals: false } },
    select: { nombre: true },
  })

  const temaOptions = temasActivos.docs.map((doc) => ({
    id: String(doc.id),
    nombre: doc.nombre,
  }))
  const allowedTemaIds = new Set(temaOptions.map((item) => item.id))
  const selectedTemaIds = parseTemaIds(params.tema, allowedTemaIds)
  const where = materialesWhere(q, selectedTemaIds, temasModo)

  const result = await payload.find({
    collection: 'materiales',
    depth: 0,
    page,
    limit,
    sort: 'numero_registro',
    overrideAccess: true,
    select: {
      numero_registro: true,
      titulo: true,
      autor: true,
      signatura: true,
      temas: true,
    },
    ...(where ? { where } : {}),
  })

  const nombrePorTema = new Map(temaOptions.map((item) => [item.id, item.nombre]))
  const idsEnPagina = new Set<string>()
  for (const doc of result.docs) {
    for (const tema of doc.temas ?? []) {
      const id = relationId(tema)
      if (id) idsEnPagina.add(id)
    }
  }

  const missingTemaIds = [...idsEnPagina].filter((id) => !nombrePorTema.has(id))
  if (missingTemaIds.length > 0) {
    const extra = await payload.find({
      collection: 'temas',
      depth: 0,
      limit: missingTemaIds.length,
      overrideAccess: true,
      where: { id: { in: missingTemaIds } },
      select: { nombre: true },
    })
    for (const doc of extra.docs) {
      nombrePorTema.set(String(doc.id), doc.nombre)
    }
  }

  const rows = result.docs.map((doc) => ({
    ...doc,
    temaNombres: (doc.temas ?? []).flatMap((tema) => {
      const id = relationId(tema)
      const nombre = id ? nombrePorTema.get(id) : undefined
      return nombre ? [nombre] : []
    }),
  }))

  const currentPage = result.page ?? page

  return (
    <article>
      <div className={styles.header}>
        <h1>Materiales</h1>
        <Link className={styles.nuevo} href="/panel/materiales/nuevo">
          Nuevo
        </Link>
      </div>
      <MaterialesSearchForm
        q={q}
        limit={limit}
        temaOptions={temaOptions}
        selectedTemaIds={selectedTemaIds}
        temasModo={temasModo}
      />
      <MaterialesTable docs={rows} />
      <MaterialesPager
        q={q}
        page={currentPage}
        limit={limit}
        temaIds={selectedTemaIds}
        temasModo={temasModo}
        totalPages={result.totalPages ?? 0}
        totalDocs={result.totalDocs ?? 0}
        hasPrevPage={Boolean(result.hasPrevPage)}
        hasNextPage={Boolean(result.hasNextPage)}
      />
    </article>
  )
}
