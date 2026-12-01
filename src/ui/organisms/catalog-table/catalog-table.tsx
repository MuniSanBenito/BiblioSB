// Listado de catálogo: el nombre abre la ficha de edición.
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
import styles from '@/ui/organisms/materiales-table/materiales-table.module.css'

export type CatalogRow = {
  id: string
  nombre: string
  extra?: string
  activo: string
}

type CatalogTableProps = {
  caption: string
  basePath: string
  docs: CatalogRow[]
  extraLabel?: string
  estadoLabel?: string
}

export function CatalogTable({
  caption,
  basePath,
  docs,
  extraLabel,
  estadoLabel = 'Activo',
}: CatalogTableProps) {
  const isEmpty = docs.length === 0
  const cols = extraLabel ? 3 : 2

  return (
    <div
      className={tableStyles.wrapper}
      role="region"
      aria-labelledby="catalog-table-caption"
      tabIndex={0}
    >
      <table className={tableStyles.table}>
        <caption id="catalog-table-caption" className="visually-hidden">
          {caption}
        </caption>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={styles.th} scope="col">
              Nombre
            </th>
            {extraLabel ? (
              <th className={styles.th} scope="col">
                {extraLabel}
              </th>
            ) : null}
            <th className={styles.th} scope="col">
              {estadoLabel}
            </th>
          </tr>
        </thead>
        <tbody className={tableStyles.tbody}>
          {isEmpty ? (
            <tr className={tableStyles.tr}>
              <td className={tableStyles.empty} colSpan={cols}>
                No hay registros.
              </td>
            </tr>
          ) : (
            docs.map((doc) => (
              <tr key={doc.id} className={tableStyles.tr}>
                <th className={styles.linkCell} scope="row">
                  <Link className={tableStyles.rowLink} href={`${basePath}/${doc.id}`}>
                    {doc.nombre}
                  </Link>
                </th>
                {extraLabel ? <td className={tableStyles.td}>{doc.extra ?? '—'}</td> : null}
                <td className={tableStyles.td}>{doc.activo}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
