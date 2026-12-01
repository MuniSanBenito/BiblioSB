// Paginado GET de socios.
import Link from 'next/link'
import styles from '@/ui/molecules/materiales-pager/materiales-pager.module.css'

type SociosPagerProps = {
  q: string
  grupo: string
  activo: string
  page: number
  limit: number
  totalPages: number
  totalDocs: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

function pageHref(page: number, limit: number, q: string, grupo: string, activo: string) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (q) params.set('q', q)
  if (grupo) params.set('grupo', grupo)
  if (activo) params.set('activo', activo)
  return `/panel/socios?${params.toString()}`
}

export function SociosPager({
  q,
  grupo,
  activo,
  page,
  limit,
  totalPages,
  totalDocs,
  hasPrevPage,
  hasNextPage,
}: SociosPagerProps) {
  const pagesLabel = totalPages > 0 ? totalPages : 1

  return (
    <nav className={styles.nav} aria-label="Paginación de socios">
      {hasPrevPage ? (
        <Link className={styles.link} href={pageHref(page - 1, limit, q, grupo, activo)}>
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
        <Link className={styles.link} href={pageHref(page + 1, limit, q, grupo, activo)}>
          Siguiente
        </Link>
      ) : (
        <span className={styles.disabled}>Siguiente</span>
      )}
    </nav>
  )
}
