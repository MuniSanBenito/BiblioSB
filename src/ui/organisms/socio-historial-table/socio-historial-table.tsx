// Historial de préstamos del socio. Sin mutaciones.
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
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
      <table className={tableStyles.table}>
        <caption id="socio-historial-caption">Historial de préstamos</caption>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={styles.th} scope="col">
              Material
            </th>
            <th className={styles.th} scope="col">
              Estado
            </th>
            <th className={styles.th} scope="col">
              Préstamo
            </th>
            <th className={styles.th} scope="col">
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
                <th className={styles.linkCell} scope="row">
                  <Link
                    className={tableStyles.rowLink}
                    href={`/panel/materiales/${doc.materialId}`}
                  >
                    {cell(doc.material)}
                  </Link>
                </th>
                <td className={tableStyles.td}>{cell(doc.estado)}</td>
                <td className={tableStyles.td}>{cell(doc.fechaPrestamo)}</td>
                <td className={tableStyles.td}>{cell(doc.fechaVencimiento)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
