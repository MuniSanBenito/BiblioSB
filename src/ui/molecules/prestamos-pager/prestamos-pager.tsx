// Paginado GET de préstamos.
import Link from 'next/link'
import styles from '@/ui/molecules/materiales-pager/materiales-pager.module.css'

type PrestamosPagerProps = {
  q: string
  estado: string
  page: number
  limit: number
  totalPages: number
  totalDocs: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

function pageHref(page: number, limit: number, q: string, estado: string) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (q) params.set('q', q)
  if (estado) params.set('estado', estado)
  return `/panel/prestamos?${params.toString()}`
}

export function PrestamosPager({
  q,
  estado,
  page,
  limit,
  totalPages,
  totalDocs,
  hasPrevPage,
  hasNextPage,
}: PrestamosPagerProps) {
  const pagesLabel = totalPages > 0 ? totalPages : 1

  return (
    <nav className={styles.nav} aria-label="Paginación de préstamos">
      {hasPrevPage ? (
        <Link className={styles.link} href={pageHref(page - 1, limit, q, estado)}>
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
        <Link className={styles.link} href={pageHref(page + 1, limit, q, estado)}>
          Siguiente
        </Link>
      ) : (
        <span className={styles.disabled}>Siguiente</span>
      )}
    </nav>
  )
}
