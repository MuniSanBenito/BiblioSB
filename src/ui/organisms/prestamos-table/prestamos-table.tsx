// Consulta de préstamos. El material abre su ficha.
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import styles from '@/ui/organisms/materiales-table/materiales-table.module.css'

export type PrestamoRow = {
  id: string
  materialId: string
  material: string
  socio: string
  estado: string
  fechaPrestamo: string
  fechaVencimiento: string
}

type PrestamosTableProps = {
  docs: PrestamoRow[]
}

export function PrestamosTable({ docs }: PrestamosTableProps) {
  const isEmpty = docs.length === 0

  return (
    <div
      className={tableStyles.wrapper}
      role="region"
      aria-labelledby="prestamos-table-caption"
      tabIndex={0}
    >
      <table
        className={tableStyles.table}
        style={{ '--table-min': '62rem', '--col-grow-min': '22rem' } as CSSProperties}
      >
        <caption id="prestamos-table-caption" className="visually-hidden">
          Listado de préstamos
        </caption>
        <colgroup>
          <col />
          <col style={{ width: '14rem' }} />
          <col style={{ width: '8rem' }} />
          <col style={{ width: '9rem' }} />
          <col style={{ width: '9rem' }} />
        </colgroup>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={`${styles.th} ${tableStyles.grow}`} scope="col" title="Material">
              Material
            </th>
            <th className={styles.th} scope="col" title="Socio">
              Socio
            </th>
            <th className={styles.th} scope="col" title="Estado">
              Estado
            </th>
            <th className={styles.th} scope="col" title="Préstamo">
              Préstamo
            </th>
            <th className={styles.th} scope="col" title="Vencimiento">
              Vencimiento
            </th>
          </tr>
        </thead>
        <tbody className={tableStyles.tbody}>
          {isEmpty ? (
            <tr className={tableStyles.tr}>
              <td className={tableStyles.empty} colSpan={5}>
                No se encontraron préstamos con ese filtro.
              </td>
            </tr>
          ) : (
            docs.map((doc) => (
              <tr key={doc.id} className={tableStyles.tr}>
                <th
                  className={`${styles.linkCell} ${tableStyles.grow}`}
                  scope="row"
                  title={doc.material}
                >
                  {doc.materialId ? (
                    <Link
                      className={tableStyles.rowLink}
                      href={`/panel/materiales/${doc.materialId}`}
                      title={doc.material}
                    >
                      {doc.material}
                    </Link>
                  ) : (
                    doc.material
                  )}
                </th>
                <td className={tableStyles.td} title={doc.socio}>
                  {doc.socio}
                </td>
                <td className={tableStyles.td} title={doc.estado}>
                  {doc.estado}
                </td>
                <td className={tableStyles.td} title={doc.fechaPrestamo}>
                  {doc.fechaPrestamo}
                </td>
                <td className={tableStyles.td} title={doc.fechaVencimiento}>
                  {doc.fechaVencimiento}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
