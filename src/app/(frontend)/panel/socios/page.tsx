import { relationId, socioEtiqueta } from '@/lib/socio-etiqueta'
import { payload } from '@/lib/payload/server'
import { SociosPager } from '@/ui/molecules/socios-pager/socios-pager'
import { SociosSearchForm } from '@/ui/molecules/socios-search-form/socios-search-form'
import { SociosTable } from '@/ui/organisms/socios-table/socios-table'
import Link from 'next/link'
import type { Where } from 'payload'
import styles from '../materiales/page.module.css'

type SearchParams = Promise<{
  q?: string
  page?: string
  limit?: string
  grupo?: string
  activo?: string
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

function sociosWhere(q: string, grupo: string, activo: string): Where | undefined {
  const and: Where[] = []

  if (/^\d+$/.test(q)) {
    and.push({ numero_socio_legado: { equals: Number(q) } })
  }

  if (grupo) {
    and.push({ grupo: { equals: grupo } })
  }

  if (activo === 'si') {
    and.push({ activo: { equals: true } })
  } else if (activo === 'no') {
    and.push({ activo: { equals: false } })
  }

  if (and.length === 0) return undefined
  return { and }
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const page = parsePage(params.page)
  const limit = parseLimit(params.limit)
  const grupo = params.grupo?.trim() ?? ''
  const activo = params.activo === 'si' || params.activo === 'no' ? params.activo : ''
  const where = sociosWhere(q, grupo, activo)

  const [result, grupos] = await Promise.all([
    payload.find({
      collection: 'socios',
      depth: 0,
      page,
      limit,
      sort: 'numero_socio_legado',
      overrideAccess: true,
      select: {
        numero_socio_legado: true,
        vinculo: true,
        ciudadano_id: true,
        departamento: true,
        grupo: true,
        activo: true,
      },
      ...(where ? { where } : {}),
    }),
    payload.find({
      collection: 'grupos',
      depth: 0,
      limit: 100,
      sort: 'nombre',
      overrideAccess: true,
      select: { nombre: true },
    }),
  ])

  const grupoNombre = new Map(grupos.docs.map((doc) => [String(doc.id), doc.nombre] as const))

  const rows = await Promise.all(
    result.docs.map(async (doc) => {
      const etiqueta = await socioEtiqueta(doc)
      const grupoID = relationId(doc.grupo)
      return {
        id: String(doc.id),
        numero: doc.numero_socio_legado != null ? String(doc.numero_socio_legado) : '—',
        identificacion: etiqueta.label,
        grupo: (grupoID && grupoNombre.get(grupoID)) || '—',
        activo: doc.activo === false ? 'No' : 'Sí',
      }
    }),
  )

  const currentPage = result.page ?? page

  return (
    <article>
      <div className={styles.header}>
        <h1>Socios</h1>
        <Link className={styles.nuevo} href="/panel/socios/nuevo">
          Nuevo
        </Link>
      </div>
      <SociosSearchForm
        q={q}
        limit={limit}
        grupo={grupo}
        activo={activo}
        grupos={grupos.docs.map((doc) => ({ id: String(doc.id), nombre: doc.nombre }))}
      />
      <SociosTable docs={rows} />
      <SociosPager
        q={q}
        grupo={grupo}
        activo={activo}
        page={currentPage}
        limit={limit}
        totalPages={result.totalPages ?? 0}
        totalDocs={result.totalDocs ?? 0}
        hasPrevPage={Boolean(result.hasPrevPage)}
        hasNextPage={Boolean(result.hasNextPage)}
      />
    </article>
  )
}
