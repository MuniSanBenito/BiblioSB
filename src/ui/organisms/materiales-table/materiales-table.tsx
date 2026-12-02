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
      <table
        className={tableStyles.table}
        style={{ '--table-min': '69rem', '--col-grow-min': '22rem' } as CSSProperties}
      >
        <caption id="materiales-table-caption" className="visually-hidden">
          Listado de materiales
        </caption>
        {/* Título sin width: absorbe el espacio libre. */}
        <colgroup>
          <col style={{ width: '9rem' }} />
          <col />
          <col style={{ width: '14rem' }} />
          <col style={{ width: '10rem' }} />
          <col style={{ width: '14rem' }} />
        </colgroup>
        <thead className={tableStyles.thead}>
          <tr className={tableStyles.tr}>
            <th className={styles.th} scope="col" title="Nº registro">
              Nº registro
            </th>
            <th className={`${styles.th} ${tableStyles.grow}`} scope="col" title="Título">
              Título
            </th>
            <th className={styles.th} scope="col" title="Autor">
              Autor
            </th>
            <th className={styles.th} scope="col" title="Signatura">
              Signatura
            </th>
            <th className={styles.th} scope="col" title="Temas">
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
                <th className={tableStyles.td} scope="row" title={cell(doc.numero_registro)}>
                  {cell(doc.numero_registro)}
                </th>
                <td className={`${styles.linkCell} ${tableStyles.grow}`}>
                  <Link
                    className={tableStyles.rowLink}
                    href={`/panel/materiales/${doc.id}`}
                    title={cell(doc.titulo)}
                  >
                    {cell(doc.titulo)}
                  </Link>
                </td>
                <td className={tableStyles.td} title={cell(doc.autor)}>
                  {cell(doc.autor)}
                </td>
                <td className={tableStyles.td} title={cell(doc.signatura)}>
                  {cell(doc.signatura)}
                </td>
                <td className={tableStyles.td} title={temasCell(doc.temaNombres)}>
                  {temasCell(doc.temaNombres)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
