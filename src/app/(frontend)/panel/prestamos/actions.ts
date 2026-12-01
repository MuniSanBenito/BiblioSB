'use server'

// Circulación: prestar, renovar, devolver y anular.
import { addDays, getLibraryDate } from '@/lib/library-date'
import { payload } from '@/lib/payload/server'
import { relationId } from '@/lib/socio-etiqueta'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

export type CirculacionResult = { ok: true } | { ok: false; message: string }

function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message
  return 'No se pudo completar la operación.'
}

async function requireUser() {
  const { user } = await payload.auth({ headers: await headers() })
  return user
}

function revalidateFichas(materialID: string, socioID: string) {
  revalidatePath('/panel/prestamos')
  revalidatePath('/panel')
  revalidatePath(`/panel/materiales/${materialID}`)
  revalidatePath(`/panel/socios/${socioID}`)
}

export async function prestar(raw: {
  materialId?: string
  socioId?: string
  numeroRegistro?: string
  numeroSocioLegado?: string
}): Promise<CirculacionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión.' }

  try {
    let materialID = raw.materialId?.trim() ?? ''
    let socioID = raw.socioId?.trim() ?? ''

    if (!materialID && raw.numeroRegistro?.trim()) {
      const n = Number(raw.numeroRegistro.trim())
      if (!Number.isInteger(n)) return { ok: false, message: 'Ingresá un número de registro.' }
      const found = await payload.find({
        collection: 'materiales',
        depth: 0,
        limit: 1,
        user,
        overrideAccess: false,
        where: { numero_registro: { equals: n } },
        select: { numero_registro: true },
      })
      materialID = found.docs[0] ? String(found.docs[0].id) : ''
      if (!materialID) return { ok: false, message: 'No hay material con ese número de registro.' }
    }

    if (!socioID && raw.numeroSocioLegado?.trim()) {
      const n = Number(raw.numeroSocioLegado.trim())
      if (!Number.isInteger(n)) return { ok: false, message: 'Ingresá un número de socio legado.' }
      const found = await payload.find({
        collection: 'socios',
        depth: 0,
        limit: 1,
        user,
        overrideAccess: false,
        where: { numero_socio_legado: { equals: n } },
        select: { numero_socio_legado: true },
      })
      socioID = found.docs[0] ? String(found.docs[0].id) : ''
      if (!socioID) return { ok: false, message: 'No hay socio con ese número legado.' }
    }

    if (!materialID || !socioID) {
      return { ok: false, message: 'Hace falta un material y un socio.' }
    }

    await payload.create({
      collection: 'prestamos',
      user,
      overrideAccess: false,
      data: {
        material: materialID,
        socio: socioID,
        estado: 'prestado',
        fecha_prestamo: getLibraryDate(),
        creado_por: user.id,
      },
    })

    revalidateFichas(materialID, socioID)
    return { ok: true }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function renovar(prestamoId: string): Promise<CirculacionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión.' }

  try {
    const prestamo = await payload.findByID({
      collection: 'prestamos',
      id: prestamoId,
      depth: 0,
      user,
      overrideAccess: false,
    })

    if (prestamo.estado !== 'prestado') {
      return { ok: false, message: 'Solo se puede renovar un préstamo abierto.' }
    }

    const socioID = relationId(prestamo.socio)
    const materialID = relationId(prestamo.material)
    if (!socioID || !materialID) {
      return { ok: false, message: 'El préstamo no tiene socio o material.' }
    }

    const socio = await payload.findByID({
      collection: 'socios',
      id: socioID,
      depth: 0,
      user,
      overrideAccess: false,
      select: { grupo: true },
    })

    const grupoID = relationId(socio.grupo)
    if (!grupoID) return { ok: false, message: 'El socio no tiene grupo.' }
    const grupo = await payload.findByID({
      collection: 'grupos',
      id: grupoID,
      depth: 0,
      user,
      overrideAccess: false,
      select: { dias_prestamo: true },
    })

    const hoy = getLibraryDate()
    const vencimiento = prestamo.fecha_vencimiento?.slice(0, 10)
    if (!vencimiento) return { ok: false, message: 'El préstamo no tiene vencimiento.' }

    const nuevo =
      vencimiento >= hoy
        ? addDays(vencimiento, grupo.dias_prestamo)
        : addDays(hoy, grupo.dias_prestamo)

    await payload.update({
      collection: 'prestamos',
      id: prestamoId,
      user,
      overrideAccess: false,
      data: {
        fecha_vencimiento: nuevo,
        renovaciones: (prestamo.renovaciones ?? 0) + 1,
      },
    })

    revalidateFichas(materialID, socioID)
    return { ok: true }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function devolver(prestamoId: string): Promise<CirculacionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión.' }

  try {
    const prestamo = await payload.findByID({
      collection: 'prestamos',
      id: prestamoId,
      depth: 0,
      user,
      overrideAccess: false,
    })

    if (prestamo.estado !== 'prestado') {
      return { ok: false, message: 'Solo se puede devolver un préstamo abierto.' }
    }

    await payload.update({
      collection: 'prestamos',
      id: prestamoId,
      user,
      overrideAccess: false,
      data: { estado: 'devuelto' },
    })

    const socioID = relationId(prestamo.socio)
    const materialID = relationId(prestamo.material)
    if (socioID && materialID) revalidateFichas(materialID, socioID)
    return { ok: true }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function anular(prestamoId: string): Promise<CirculacionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión.' }

  try {
    const prestamo = await payload.findByID({
      collection: 'prestamos',
      id: prestamoId,
      depth: 0,
      user,
      overrideAccess: false,
    })

    if (prestamo.estado !== 'prestado') {
      return { ok: false, message: 'Solo se puede anular un préstamo abierto.' }
    }

    await payload.update({
      collection: 'prestamos',
      id: prestamoId,
      user,
      overrideAccess: false,
      data: { estado: 'anulado' },
    })

    const socioID = relationId(prestamo.socio)
    const materialID = relationId(prestamo.material)
    if (socioID && materialID) revalidateFichas(materialID, socioID)
    return { ok: true }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}
