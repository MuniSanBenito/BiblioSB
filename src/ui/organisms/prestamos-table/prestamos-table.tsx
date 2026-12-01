// Consulta de préstamos. El material abre su ficha.
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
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
      <table className={tableStyles.table}>
        <caption id="prestamos-table-caption" className="visually-hidden">
          Listado de préstamos
        </caption>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={styles.th} scope="col">
              Material
            </th>
            <th className={styles.th} scope="col">
              Socio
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
              <td className={tableStyles.empty} colSpan={5}>
                No se encontraron préstamos con ese filtro.
              </td>
            </tr>
          ) : (
            docs.map((doc) => (
              <tr key={doc.id} className={tableStyles.tr}>
                <th className={styles.linkCell} scope="row">
                  {doc.materialId ? (
                    <Link
                      className={tableStyles.rowLink}
                      href={`/panel/materiales/${doc.materialId}`}
                    >
                      {doc.material}
                    </Link>
                  ) : (
                    doc.material
                  )}
                </th>
                <td className={tableStyles.td}>{doc.socio}</td>
                <td className={tableStyles.td}>{doc.estado}</td>
                <td className={tableStyles.td}>{doc.fechaPrestamo}</td>
                <td className={tableStyles.td}>{doc.fechaVencimiento}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
