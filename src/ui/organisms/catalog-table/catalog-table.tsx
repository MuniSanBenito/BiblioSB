// Listado de catálogo: el nombre abre la ficha de edición.
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
import type { CSSProperties } from 'react'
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
      <table
        className={tableStyles.table}
        style={
          {
            '--table-min': extraLabel ? '38rem' : '28rem',
            '--col-grow-min': extraLabel ? '18rem' : '22rem',
          } as CSSProperties
        }
      >
        <caption id="catalog-table-caption" className="visually-hidden">
          {caption}
        </caption>
        {/* Nombre absorbe el espacio libre. */}
        <colgroup>
          <col />
          {extraLabel ? <col style={{ width: '14rem' }} /> : null}
          <col style={{ width: '6rem' }} />
        </colgroup>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={`${styles.th} ${tableStyles.grow}`} scope="col" title="Nombre">
              Nombre
            </th>
            {extraLabel ? (
              <th className={styles.th} scope="col" title={extraLabel}>
                {extraLabel}
              </th>
            ) : null}
            <th className={styles.th} scope="col" title={estadoLabel}>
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
                <th className={`${styles.linkCell} ${tableStyles.grow}`} scope="row">
                  <Link
                    className={tableStyles.rowLink}
                    href={`${basePath}/${doc.id}`}
                    title={doc.nombre}
                  >
                    {doc.nombre}
                  </Link>
                </th>
                {extraLabel ? (
                  <td className={tableStyles.td} title={doc.extra ?? '—'}>
                    {doc.extra ?? '—'}
                  </td>
                ) : null}
                <td className={tableStyles.td} title={doc.activo}>
                  {doc.activo}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
