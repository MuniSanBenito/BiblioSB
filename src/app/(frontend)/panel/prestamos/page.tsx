import { getLibraryDate } from '@/lib/library-date'
import { payload } from '@/lib/payload/server'
import { relationId, socioEtiqueta } from '@/lib/socio-etiqueta'
import { PrestamosPager } from '@/ui/molecules/prestamos-pager/prestamos-pager'
import { PrestamosSearchForm } from '@/ui/molecules/prestamos-search-form/prestamos-search-form'
import { PrestamosTable } from '@/ui/organisms/prestamos-table/prestamos-table'
import type { Where } from 'payload'

type SearchParams = Promise<{
  q?: string
  page?: string
  limit?: string
  estado?: string
}>

const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

function parsePage(raw: string | undefined) {
  const value = Number(raw)
  if (Number.isInteger(value) && value >= 1) return value
  return 1
}

function parseLimit(raw: string | undefined) {
  const value = Number(raw)
  if (Number.isInteger(value) && value >= 1 && value <= MAX_LIMIT) return value
  return DEFAULT_LIMIT
}

function parseEstado(raw: string | undefined) {
  if (raw === 'abierto' || raw === 'vencido' || raw === 'devuelto' || raw === 'anulado') return raw
  return ''
}

function fechaCorta(value: string | null | undefined) {
  if (!value) return '—'
  return value.slice(0, 10)
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const page = parsePage(params.page)
  const limit = parseLimit(params.limit)
  const estado = parseEstado(params.estado)
  const hoy = getLibraryDate()

  const and: Where[] = []

  // Vencido sigue siendo prestado en DB; abierto es prestado aún no vencido.
  if (estado === 'abierto') {
    and.push({ estado: { equals: 'prestado' } })
    and.push({
      or: [
        { fecha_vencimiento: { greater_than_equal: hoy } },
        { fecha_vencimiento: { exists: false } },
      ],
    })
  } else if (estado === 'vencido') {
    and.push({ estado: { equals: 'prestado' } })
    and.push({ fecha_vencimiento: { less_than: hoy } })
  } else if (estado === 'devuelto' || estado === 'anulado') {
    and.push({ estado: { equals: estado } })
  }

  if (/^\d+$/.test(q)) {
    const n = Number(q)
    const [materiales, socios] = await Promise.all([
      payload.find({
        collection: 'materiales',
        depth: 0,
        limit: 20,
        overrideAccess: true,
        where: { numero_registro: { equals: n } },
        select: { numero_registro: true },
      }),
      payload.find({
        collection: 'socios',
        depth: 0,
        limit: 20,
        overrideAccess: true,
        where: { numero_socio_legado: { equals: n } },
        select: { numero_socio_legado: true },
      }),
    ])

    const or: Where[] = []
    if (materiales.docs[0]) or.push({ material: { equals: String(materiales.docs[0].id) } })
    if (socios.docs[0]) or.push({ socio: { equals: String(socios.docs[0].id) } })
    if (or.length === 0) {
      and.push({ id: { equals: 'sin-resultados' } })
    } else {
      and.push({ or })
    }
  }

  const result = await payload.find({
    collection: 'prestamos',
    depth: 0,
    page,
    limit,
    sort: '-fecha_prestamo',
    overrideAccess: true,
    select: {
      material: true,
      socio: true,
      estado: true,
      fecha_prestamo: true,
      fecha_vencimiento: true,
    },
    ...(and.length > 0 ? { where: { and } } : {}),
  })

  const rows = await Promise.all(
    result.docs.map(async (doc) => {
      const materialID = relationId(doc.material) ?? ''
      const socioID = relationId(doc.socio)

      let materialLabel = materialID
      if (materialID) {
        try {
          const material = await payload.findByID({
            collection: 'materiales',
            id: materialID,
            depth: 0,
            overrideAccess: true,
            select: { titulo: true, numero_registro: true },
          })
          materialLabel = `${material.numero_registro ?? ''} · ${material.titulo}`
        } catch {
          materialLabel = materialID
        }
      }

      let socioLabel = 'Socio'
      if (socioID) {
        try {
          const socio = await payload.findByID({
            collection: 'socios',
            id: socioID,
            depth: 0,
            overrideAccess: true,
            select: {
              numero_socio_legado: true,
              vinculo: true,
              ciudadano_id: true,
              departamento: true,
            },
          })
          socioLabel = (await socioEtiqueta(socio)).label
        } catch {
          socioLabel = 'Socio'
        }
      }

      const vencimiento = doc.fecha_vencimiento?.slice(0, 10)
      const vencido = doc.estado === 'prestado' && vencimiento != null && vencimiento < hoy
      // La columna usa las mismas etiquetas que el filtro, no el valor crudo de DB.
      const estadoVisible = vencido ? 'vencido' : doc.estado === 'prestado' ? 'abierto' : doc.estado

      return {
        id: String(doc.id),
        materialId: materialID,
        material: materialLabel,
        socio: socioLabel,
        estado: estadoVisible,
        fechaPrestamo: fechaCorta(doc.fecha_prestamo),
        fechaVencimiento: fechaCorta(doc.fecha_vencimiento),
      }
    }),
  )

  const currentPage = result.page ?? page

  return (
    <article>
      <h1>Préstamos</h1>
      <PrestamosSearchForm q={q} limit={limit} estado={estado} />
      <PrestamosTable docs={rows} />
      <PrestamosPager
        q={q}
        estado={estado}
        page={currentPage}
        limit={limit}
        totalPages={result.totalPages ?? 0}
        totalDocs={result.totalDocs ?? 0}
        hasPrevPage={Boolean(result.hasPrevPage)}
        hasNextPage={Boolean(result.hasNextPage)}
      />
    </article>
  )
}
