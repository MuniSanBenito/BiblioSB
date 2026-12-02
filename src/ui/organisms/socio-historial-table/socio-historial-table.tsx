// Historial de préstamos del socio. Sin mutaciones.
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import styles from '@/ui/organisms/materiales-table/materiales-table.module.css'

export type HistorialRow = {
  id: string
  materialId: string
  material: string
  estado: string
  fechaPrestamo: string
  fechaVencimiento: string
}

type SocioHistorialTableProps = {
  docs: HistorialRow[]
}

function cell(value: string) {
  return value || '—'
}

export function SocioHistorialTable({ docs }: SocioHistorialTableProps) {
  const isEmpty = docs.length === 0

  return (
    <div
      className={tableStyles.wrapper}
      role="region"
      aria-labelledby="socio-historial-caption"
      tabIndex={0}
    >
      <table
        className={tableStyles.table}
        style={{ '--table-min': '48rem', '--col-grow-min': '22rem' } as CSSProperties}
      >
        <caption id="socio-historial-caption">Historial de préstamos</caption>
        <colgroup>
          <col />
          <col style={{ width: '8rem' }} />
          <col style={{ width: '9rem' }} />
          <col style={{ width: '9rem' }} />
        </colgroup>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={`${styles.th} ${tableStyles.grow}`} scope="col" title="Material">
              Material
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
              <td className={tableStyles.empty} colSpan={4}>
                Este socio no tiene préstamos.
              </td>
            </tr>
          ) : (
            docs.map((doc) => (
              <tr key={doc.id} className={tableStyles.tr}>
                <th className={`${styles.linkCell} ${tableStyles.grow}`} scope="row">
                  <Link
                    className={tableStyles.rowLink}
                    href={`/panel/materiales/${doc.materialId}`}
                    title={cell(doc.material)}
                  >
                    {cell(doc.material)}
                  </Link>
                </th>
                <td className={tableStyles.td} title={cell(doc.estado)}>
                  {cell(doc.estado)}
                </td>
                <td className={tableStyles.td} title={cell(doc.fechaPrestamo)}>
                  {cell(doc.fechaPrestamo)}
                </td>
                <td className={tableStyles.td} title={cell(doc.fechaVencimiento)}>
                  {cell(doc.fechaVencimiento)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
