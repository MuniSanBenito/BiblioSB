// Paginado GET de materiales; no reutiliza PaginationNav de ciudadanos.
import Link from 'next/link'
import styles from './materiales-pager.module.css'

type MaterialesPagerProps = {
  q: string
  page: number
  limit: number
  temaIds: string[]
  temasModo: 'algunos' | 'todos'
  totalPages: number
  totalDocs: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

function pageHref(
  page: number,
  limit: number,
  q: string,
  temaIds: string[],
  temasModo: 'algunos' | 'todos',
) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (q) params.set('q', q)
  for (const id of temaIds) params.append('tema', id)
  params.set('temasModo', temasModo)
  return `/panel/materiales?${params.toString()}`
}

export function MaterialesPager({
  q,
  page,
  limit,
  temaIds,
  temasModo,
  totalPages,
  totalDocs,
  hasPrevPage,
  hasNextPage,
}: MaterialesPagerProps) {
  const pagesLabel = totalPages > 0 ? totalPages : 1
  const href = (target: number) => pageHref(target, limit, q, temaIds, temasModo)

  return (
    <nav className={styles.nav} aria-label="Paginación de materiales">
      {hasPrevPage ? (
        <Link className={styles.link} href={href(page - 1)}>
          Anterior
        </Link>
      ) : (
        <span className={styles.disabled}>Anterior</span>
      )}
      <p className={styles.status}>
        Página {page} de {pagesLabel} · {totalDocs} resultado
        {totalDocs === 1 ? '' : 's'}
      </p>
      {hasNextPage ? (
        <Link className={styles.link} href={href(page + 1)}>
          Siguiente
        </Link>
      ) : (
        <span className={styles.disabled}>Siguiente</span>
      )}
    </nav>
  )
}
