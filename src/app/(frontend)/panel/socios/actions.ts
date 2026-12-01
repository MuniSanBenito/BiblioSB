'use server'

// Alta, edición y vínculo de socios. Auth en cada llamada.
import { globalSdk } from '@/lib/payload/global-sdk'
import { payload } from '@/lib/payload/server'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

export type ActionResult = { ok: true; id: string } | { ok: false; message: string }

export type CiudadanoHit = { id: string; nombre: string; numero_documento: string }

function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message
  return 'No se pudo guardar. Volvé a intentar.'
}

async function requireUser() {
  const { user } = await payload.auth({ headers: await headers() })
  return user
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

export async function searchCiudadanos(q: string): Promise<CiudadanoHit[]> {
  const user = await requireUser()
  if (!user) return []

  const query = q.trim()
  if (!query) return []

  const result = (await globalSdk.find({
    collection: 'contribuyentes',
    limit: 20,
    sort: 'nombre',
    where: {
      or: [{ nombre: { contains: query } }, { numero_documento: { contains: query } }],
    },
    select: { nombre: true, numero_documento: true },
  })) as { docs: { id: string; nombre?: string | null; numero_documento?: string | null }[] }

  return result.docs.map((doc) => ({
    id: String(doc.id),
    nombre: doc.nombre?.trim() || 'Sin nombre',
    numero_documento: doc.numero_documento?.trim() || '—',
  }))
}

export async function createSocio(raw: {
  vinculo: 'ciudadano' | 'departamento'
  ciudadano_id: string
  departamento: string
  grupo: string
  notas: string
}): Promise<ActionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión para guardar.' }

  try {
    if (raw.vinculo === 'ciudadano') {
      const ciudadanoID = raw.ciudadano_id.trim()
      if (!ciudadanoID) return { ok: false, message: 'Elegí un ciudadano.' }

      const ciudadano = (await globalSdk.findByID({
        collection: 'contribuyentes',
        id: ciudadanoID,
        select: { nombre: true },
      })) as { nombre?: string | null }

      const nombre = ciudadano.nombre?.trim()
      if (!nombre) return { ok: false, message: 'El ciudadano no tiene nombre.' }

      const doc = await payload.create({
        collection: 'socios',
        user,
        overrideAccess: false,
        data: {
          origen: 'nuevo',
          vinculo: 'ciudadano',
          ciudadano_id: ciudadanoID,
          grupo: raw.grupo,
          nombre,
          apellido: nombre,
          notas: emptyToNull(raw.notas),
          activo: true,
        },
      })

      revalidatePath('/panel/socios')
      revalidatePath(`/panel/socios/${doc.id}`)
      return { ok: true, id: String(doc.id) }
    }

    const departamentoID = raw.departamento.trim()
    if (!departamentoID) return { ok: false, message: 'Elegí un departamento.' }

    const departamento = await payload.findByID({
      collection: 'departamentos',
      id: departamentoID,
      depth: 0,
      user,
      overrideAccess: false,
      select: { nombre: true },
    })

    const doc = await payload.create({
      collection: 'socios',
      user,
      overrideAccess: false,
      data: {
        origen: 'nuevo',
        vinculo: 'departamento',
        departamento: departamentoID,
        grupo: raw.grupo,
        nombre: departamento.nombre,
        notas: emptyToNull(raw.notas),
        activo: true,
      },
    })

    revalidatePath('/panel/socios')
    revalidatePath(`/panel/socios/${doc.id}`)
    return { ok: true, id: String(doc.id) }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function updateSocio(
  id: string,
  raw: { grupo: string; notas: string; activo: boolean },
): Promise<ActionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión para guardar.' }
  if (!id) return { ok: false, message: 'Falta el identificador del socio.' }

  try {
    await payload.update({
      collection: 'socios',
      id,
      user,
      overrideAccess: false,
      data: {
        grupo: raw.grupo,
        notas: emptyToNull(raw.notas),
        activo: raw.activo,
      },
    })

    revalidatePath('/panel/socios')
    revalidatePath(`/panel/socios/${id}`)
    return { ok: true, id }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function vincularCiudadano(id: string, ciudadanoId: string): Promise<ActionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión para vincular.' }
  if (!id) return { ok: false, message: 'Falta el identificador del socio.' }

  const ciudadanoID = ciudadanoId.trim()
  if (!ciudadanoID) return { ok: false, message: 'Elegí un ciudadano.' }

  try {
    await payload.update({
      collection: 'socios',
      id,
      user,
      overrideAccess: false,
      data: {
        vinculo: 'ciudadano',
        ciudadano_id: ciudadanoID,
        departamento: null,
      },
    })

    revalidatePath('/panel/socios')
    revalidatePath(`/panel/socios/${id}`)
    return { ok: true, id }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}
