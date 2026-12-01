// Paginado GET de materiales; no reutiliza PaginationNav de ciudadanos.
import Link from 'next/link'
import styles from './materiales-pager.module.css'

type MaterialesPagerProps = {
  q: string
  page: number
  limit: number
  totalPages: number
  totalDocs: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

function pageHref(page: number, limit: number, q: string) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (q) params.set('q', q)
  return `/panel/materiales?${params.toString()}`
}

export function MaterialesPager({
  q,
  page,
  limit,
  totalPages,
  totalDocs,
  hasPrevPage,
  hasNextPage,
}: MaterialesPagerProps) {
  const pagesLabel = totalPages > 0 ? totalPages : 1

  return (
    <nav className={styles.nav} aria-label="Paginación de materiales">
      {hasPrevPage ? (
        <Link className={styles.link} href={pageHref(page - 1, limit, q)}>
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
        <Link className={styles.link} href={pageHref(page + 1, limit, q)}>
          Siguiente
        </Link>
      ) : (
        <span className={styles.disabled}>Siguiente</span>
      )}
    </nav>
  )
}
