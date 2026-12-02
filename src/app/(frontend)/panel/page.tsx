// Home operativo: KPIs del día, vencimientos de la semana y movimiento reciente.
import { addDays, getLibraryDate } from '@/lib/library-date'
import { payload } from '@/lib/payload/server'
import { relationId, socioEtiqueta } from '@/lib/socio-etiqueta'
import { InicioEstadoChart } from '@/ui/organisms/inicio-estado-chart/inicio-estado-chart'
import { InicioKpis } from '@/ui/organisms/inicio-kpis/inicio-kpis'
import { InicioMovimientoChart } from '@/ui/organisms/inicio-movimiento-chart/inicio-movimiento-chart'
import { InicioVencimientosTable } from '@/ui/organisms/inicio-vencimientos-table/inicio-vencimientos-table'
import styles from './page.module.css'

// Payload guarda datetime; el home trabaja solo con YYYY-MM-DD.
function fechaCorta(value: string | null | undefined) {
  if (!value) return '—'
  return value.slice(0, 10)
}

function etiquetaDia(iso: string) {
  const [, month, day] = iso.split('-')
  return `${day}/${month}`
}

function serieVacia(desde: string, hasta: string) {
  const days: { fecha: string; label: string; prestamos: number; devoluciones: number }[] = []
  let cursor = desde
  while (cursor <= hasta) {
    days.push({ fecha: cursor, label: etiquetaDia(cursor), prestamos: 0, devoluciones: 0 })
    cursor = addDays(cursor, 1)
  }
  return days
}

export default async function Page() {
  const hoy = getLibraryDate()
  const desde7 = addDays(hoy, -6)
  const desde30 = addDays(hoy, -29)
  const finSemana = addDays(hoy, 6)

  const [enCatalogo, prestados, atrasos, sociosActivos, vencen, movimiento] = await Promise.all([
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
    payload.find({
      collection: 'prestamos',
      depth: 0,
      limit: 100,
      sort: 'fecha_vencimiento',
      overrideAccess: true,
      select: {
        material: true,
        socio: true,
        fecha_vencimiento: true,
      },
      where: {
        and: [
          { estado: { equals: 'prestado' } },
          { fecha_vencimiento: { greater_than_equal: hoy } },
          { fecha_vencimiento: { less_than_equal: finSemana } },
        ],
      },
    }),
    payload.find({
      collection: 'prestamos',
      depth: 0,
      pagination: false,
      overrideAccess: true,
      select: {
        fecha_prestamo: true,
        fecha_devolucion: true,
      },
      where: {
        or: [
          { fecha_prestamo: { greater_than_equal: desde30 } },
          { fecha_devolucion: { greater_than_equal: desde30 } },
        ],
      },
    }),
  ])

  const enSala = Math.max(0, enCatalogo.totalDocs - prestados.totalDocs)
  const enPlazo = Math.max(0, prestados.totalDocs - atrasos.totalDocs)

  const mes = serieVacia(desde30, hoy)
  const porFecha = new Map(mes.map((day) => [day.fecha, day]))

  for (const doc of movimiento.docs) {
    const prestamo = fechaCorta(doc.fecha_prestamo)
    const prestamoDia = prestamo === '—' ? undefined : porFecha.get(prestamo)
    if (prestamoDia) prestamoDia.prestamos += 1

    const devolucion = fechaCorta(doc.fecha_devolucion)
    const devolucionDia = devolucion === '—' ? undefined : porFecha.get(devolucion)
    if (devolucionDia) devolucionDia.devoluciones += 1
  }

  const semana = mes.filter((day) => day.fecha >= desde7)

  const vencenRows = await Promise.all(
    vencen.docs.map(async (doc) => {
      const materialID = relationId(doc.material) ?? ''
      const socioID = relationId(doc.socio)
      const vencimiento = fechaCorta(doc.fecha_vencimiento)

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

      return {
        id: String(doc.id),
        materialId: materialID,
        material: materialLabel,
        socio: socioLabel,
        fechaVencimiento: vencimiento,
        cuando: vencimiento === hoy ? 'Hoy' : 'Esta semana',
      }
    }),
  )

  return (
    <article>
      <h1>Inicio</h1>
      <InicioKpis
        enSala={enSala}
        prestados={prestados.totalDocs}
        atrasos={atrasos.totalDocs}
        sociosActivos={sociosActivos.totalDocs}
      />
      <h2 className={styles.heading}>Estado actual</h2>
      <InicioEstadoChart enPlazo={enPlazo} atrasos={atrasos.totalDocs} />
      <h2 className={styles.heading}>Vencen esta semana</h2>
      <InicioVencimientosTable docs={vencenRows} />
      <h2 className={styles.heading}>Últimos 7 días</h2>
      <InicioMovimientoChart
        caption="Préstamos y devoluciones de los últimos 7 días"
        data={semana}
      />
      <h2 className={styles.heading}>Últimos 30 días</h2>
      <InicioMovimientoChart
        caption="Préstamos y devoluciones de los últimos 30 días"
        data={mes}
        tickInterval={3}
      />
    </article>
  )
}
