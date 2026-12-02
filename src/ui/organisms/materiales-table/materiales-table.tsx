// Columnas del listado; el título abre la ficha.
import type { Materiale } from '@/payload-types'
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import styles from './materiales-table.module.css'

type MaterialRow = Pick<Materiale, 'id' | 'numero_registro' | 'titulo' | 'autor' | 'signatura'> & {
  temaNombres: string[]
}

type MaterialesTableProps = {
  docs: MaterialRow[]
}

function cell(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  return String(value)
}

function temasCell(nombres: string[]) {
  if (nombres.length === 0) return '—'
  return nombres.join(', ')
}

export function MaterialesTable({ docs }: MaterialesTableProps) {
  const isEmpty = docs.length === 0
  const labelVars = {
    '--label-2': '"Título"',
    '--label-3': '"Autor"',
    '--label-4': '"Signatura"',
    '--label-5': '"Temas"',
  } as CSSProperties

  return (
    <div
      className={tableStyles.wrapper}
      role="region"
      aria-labelledby="materiales-table-caption"
      tabIndex={0}
      style={labelVars}
    >
      <table className={tableStyles.table}>
        <caption id="materiales-table-caption" className="visually-hidden">
          Listado de materiales
        </caption>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={styles.th} scope="col">
              Nº registro
            </th>
            <th className={styles.th} scope="col">
              Título
            </th>
            <th className={styles.th} scope="col">
              Autor
            </th>
            <th className={styles.th} scope="col">
              Signatura
            </th>
            <th className={styles.th} scope="col">
              Temas
            </th>
          </tr>
        </thead>
        <tbody className={tableStyles.tbody}>
          {isEmpty ? (
            <tr className={tableStyles.tr}>
              <td className={tableStyles.empty} colSpan={5}>
                No se encontraron materiales con esa búsqueda.
              </td>
            </tr>
          ) : (
            docs.map((doc) => (
              <tr key={doc.id} className={tableStyles.tr}>
                <th className={tableStyles.td} scope="row">
                  {cell(doc.numero_registro)}
                </th>
                <td className={styles.linkCell}>
                  <Link className={tableStyles.rowLink} href={`/panel/materiales/${doc.id}`}>
                    {cell(doc.titulo)}
                  </Link>
                </td>
                <td className={tableStyles.td}>{cell(doc.autor)}</td>
                <td className={tableStyles.td}>{cell(doc.signatura)}</td>
                <td className={tableStyles.td}>{temasCell(doc.temaNombres)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
