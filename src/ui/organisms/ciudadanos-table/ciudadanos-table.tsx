// Tabla de contribuyentes: columnas ordenables vía searchParams.
import type { Contribuyente } from '@/data/contribuyente'
import { DataTable, type DataTableHeader } from '@/ui/molecules/data-table/data-table'
import tableStyles from '@/ui/molecules/data-table/data-table.module.css'
import Link from 'next/link'

type SortField =
  'nombre' | 'domicilio' | 'tipo_documento' | 'numero_documento' | 'email' | 'telefono_web'

type SortOrder = 'asc' | 'desc'

const COLUMNS: { field: SortField; label: string; width: string; grow?: boolean }[] = [
  { field: 'nombre', label: 'Nombre', width: '14rem' },
  { field: 'domicilio', label: 'Domicilio', width: '18rem', grow: true },
  { field: 'tipo_documento', label: 'Tipo doc.', width: '8rem' },
  { field: 'numero_documento', label: 'Nº documento', width: '10rem' },
  { field: 'email', label: 'Email', width: '16rem' },
  { field: 'telefono_web', label: 'Teléfono', width: '9rem' },
]

// Códigos AFIP → etiqueta legible.
const TIPO_DOCUMENTO_LABEL: Record<number, string> = {
  80: 'CUIT',
  89: 'LE',
  90: 'LC',
  96: 'DNI',
}

type CiudadanoRow = Pick<
  Contribuyente,
  'id' | 'nombre' | 'domicilio' | 'tipo_documento' | 'numero_documento' | 'email' | 'telefono_web'
>

type CiudadanosTableProps = {
  docs: CiudadanoRow[]
  q: string
  limit: number
  sort: SortField
  order: SortOrder
}

function cell(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  return String(value)
}

function tipoDocumentoLabel(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return '—'
  }

  return TIPO_DOCUMENTO_LABEL[value] ?? String(value)
}

// Misma columna togglea; otra columna arranca ASC. Siempre page=1.
function sortHref(field: SortField, q: string, limit: number, sort: SortField, order: SortOrder) {
  const nextOrder: SortOrder = field === sort && order === 'asc' ? 'desc' : 'asc'
  const params = new URLSearchParams()
  params.set('page', '1')
  params.set('limit', String(limit))
  params.set('sort', field)
  params.set('order', nextOrder)

  if (q) {
    params.set('q', q)
  }

  return `/panel/ciudadanos?${params.toString()}`
}

function buildHeaders(
  q: string,
  limit: number,
  sort: SortField,
  order: SortOrder,
): DataTableHeader[] {
  return COLUMNS.map(({ field, label, width, grow }) => {
    const header: DataTableHeader = {
      label,
      href: sortHref(field, q, limit, sort, order),
      width,
      grow,
    }

    // Solo la columna activa lleva aria-sort.
    if (field === sort) {
      header.ariaSort = order === 'asc' ? 'ascending' : 'descending'
    }

    return header
  })
}

export function CiudadanosTable({ docs, q, limit, sort, order }: CiudadanosTableProps) {
  const headers = buildHeaders(q, limit, sort, order)

  return (
    <DataTable
      caption="Listado de ciudadanos"
      captionId="ciudadanos-table-caption"
      headers={headers}
      isEmpty={docs.length === 0}
      emptyMessage="No se encontraron ciudadanos con esa búsqueda."
    >
      {docs.map((doc) => (
        <tr key={doc.id} className={tableStyles.tr}>
          <th className={tableStyles.rowHead} scope="row">
            {/* Solo el nombre navega al detalle; resto de la fila no es clickeable. */}
            <Link
              className={tableStyles.rowLink}
              href={`/panel/ciudadanos/${doc.id}`}
              title={cell(doc.nombre)}
            >
              {cell(doc.nombre)}
            </Link>
          </th>
          <td className={`${tableStyles.td} ${tableStyles.grow}`} title={cell(doc.domicilio)}>
            {cell(doc.domicilio)}
          </td>
          <td className={tableStyles.td} title={tipoDocumentoLabel(doc.tipo_documento)}>
            {tipoDocumentoLabel(doc.tipo_documento)}
          </td>
          <td className={tableStyles.td} title={cell(doc.numero_documento)}>
            {cell(doc.numero_documento)}
          </td>
          <td className={tableStyles.td} title={cell(doc.email)}>
            {cell(doc.email)}
          </td>
          <td className={tableStyles.td} title={cell(doc.telefono_web)}>
            {cell(doc.telefono_web)}
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
