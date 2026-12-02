// Listado de socios. El nº legado abre la ficha.
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import styles from '@/ui/organisms/materiales-table/materiales-table.module.css'

export type SocioRow = {
  id: string
  numero: string
  identificacion: string
  grupo: string
  activo: string
}

type SociosTableProps = {
  docs: SocioRow[]
}

export function SociosTable({ docs }: SociosTableProps) {
  const isEmpty = docs.length === 0

  return (
    <div
      className={tableStyles.wrapper}
      role="region"
      aria-labelledby="socios-table-caption"
      tabIndex={0}
    >
      <table
        className={tableStyles.table}
        style={{ '--table-min': '48rem', '--col-grow-min': '18rem' } as CSSProperties}
      >
        <caption id="socios-table-caption" className="visually-hidden">
          Listado de socios
        </caption>
        <colgroup>
          <col style={{ width: '12rem' }} />
          <col />
          <col style={{ width: '12rem' }} />
          <col style={{ width: '6rem' }} />
        </colgroup>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={styles.th} scope="col" title="Nº socio legado">
              Nº socio legado
            </th>
            <th className={`${styles.th} ${tableStyles.grow}`} scope="col" title="Identificación">
              Identificación
            </th>
            <th className={styles.th} scope="col" title="Grupo">
              Grupo
            </th>
            <th className={styles.th} scope="col" title="Activo">
              Activo
            </th>
          </tr>
        </thead>
        <tbody className={tableStyles.tbody}>
          {isEmpty ? (
            <tr className={tableStyles.tr}>
              <td className={tableStyles.empty} colSpan={4}>
                No se encontraron socios con esa búsqueda.
              </td>
            </tr>
          ) : (
            docs.map((doc) => (
              <tr key={doc.id} className={tableStyles.tr}>
                <th className={styles.linkCell} scope="row">
                  <Link
                    className={tableStyles.rowLink}
                    href={`/panel/socios/${doc.id}`}
                    title={doc.numero}
                  >
                    {doc.numero}
                  </Link>
                </th>
                <td className={`${tableStyles.td} ${tableStyles.grow}`} title={doc.identificacion}>
                  {doc.identificacion}
                </td>
                <td className={tableStyles.td} title={doc.grupo}>
                  {doc.grupo}
                </td>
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
