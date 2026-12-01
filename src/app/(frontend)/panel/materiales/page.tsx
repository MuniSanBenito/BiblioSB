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

function materialesWhere(q: string): Where | undefined {
  if (!q) return undefined

  const or: Where[] = [
    { titulo: { contains: q } },
    { autor: { contains: q } },
    { signatura: { contains: q } },
  ]

  if (/^\d+$/.test(q)) {
    or.push({ numero_registro: { equals: Number(q) } })
  }

  return { or }
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const page = parsePage(params.page)
  const limit = parseLimit(params.limit)
  const where = materialesWhere(q)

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
    },
    ...(where ? { where } : {}),
  })

  const currentPage = result.page ?? page

  return (
    <article>
      <div className={styles.header}>
        <h1>Materiales</h1>
        <Link className={styles.nuevo} href="/panel/materiales/nuevo">
          Nuevo
        </Link>
      </div>
      <MaterialesSearchForm q={q} limit={limit} />
      <MaterialesTable docs={result.docs} />
      <MaterialesPager
        q={q}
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
