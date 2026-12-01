import { getLibraryDate } from '@/lib/library-date'
import { payload } from '@/lib/payload/server'

export default async function Page() {
  const hoy = getLibraryDate()

  const [enCatalogo, prestados, atrasos, sociosActivos] = await Promise.all([
    payload.count({
      collection: 'materiales',
      where: { dado_de_baja: { not_equals: true } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'prestamos',
      where: { estado: { equals: 'prestado' } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'prestamos',
      where: {
        and: [{ estado: { equals: 'prestado' } }, { fecha_vencimiento: { less_than: hoy } }],
      },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'socios',
      where: { activo: { equals: true } },
      overrideAccess: true,
    }),
  ])

  // En sala = piezas no dadas de baja menos préstamos abiertos.
  const enSala = enCatalogo.totalDocs - prestados.totalDocs

  return (
    <article>
      <h1>Inicio</h1>
      <dl>
        <dt>En sala</dt>
        <dd>{enSala}</dd>
        <dt>Prestados</dt>
        <dd>{prestados.totalDocs}</dd>
        <dt>Atrasos</dt>
        <dd>{atrasos.totalDocs}</dd>
        <dt>Socios activos</dt>
        <dd>{sociosActivos.totalDocs}</dd>
      </dl>
    </article>
  )
}
