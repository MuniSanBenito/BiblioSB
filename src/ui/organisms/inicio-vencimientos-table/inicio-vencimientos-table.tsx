// Vencen hoy o en los próximos 6 días. El material abre su ficha.
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import styles from '@/ui/organisms/materiales-table/materiales-table.module.css'

export type VencimientoRow = {
  id: string
  materialId: string
  material: string
  socio: string
  fechaVencimiento: string
  cuando: string
}

type InicioVencimientosTableProps = {
  docs: VencimientoRow[]
}

export function InicioVencimientosTable({ docs }: InicioVencimientosTableProps) {
  const isEmpty = docs.length === 0
  const labelVars = {
    '--label-2': '"Socio"',
    '--label-3': '"Vencimiento"',
    '--label-4': '"Cuándo"',
  } as CSSProperties

  return (
    <div
      className={tableStyles.wrapper}
      role="region"
      aria-labelledby="inicio-vencimientos-caption"
      tabIndex={0}
    >
      <table
        className={tableStyles.table}
        style={
          {
            ...labelVars,
            '--table-min': '48rem',
            '--col-grow-min': '18rem',
          } as CSSProperties
        }
      >
        <caption id="inicio-vencimientos-caption" className="visually-hidden">
          Préstamos que vencen hoy o esta semana
        </caption>
        <colgroup>
          <col />
          <col style={{ width: '14rem' }} />
          <col style={{ width: '9rem' }} />
          <col style={{ width: '8rem' }} />
        </colgroup>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={`${styles.th} ${tableStyles.grow}`} scope="col" title="Material">
              Material
            </th>
            <th className={styles.th} scope="col" title="Socio">
              Socio
            </th>
            <th className={styles.th} scope="col" title="Vencimiento">
              Vencimiento
            </th>
            <th className={styles.th} scope="col" title="Cuándo">
              Cuándo
            </th>
          </tr>
        </thead>
        <tbody className={tableStyles.tbody}>
          {isEmpty ? (
            <tr className={tableStyles.tr}>
              <td className={tableStyles.empty} colSpan={4}>
                No hay préstamos que venzan esta semana.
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
                <td className={tableStyles.td} title={doc.fechaVencimiento}>
                  {doc.fechaVencimiento}
                </td>
                <td className={tableStyles.td} title={doc.cuando}>
                  {doc.cuando}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
