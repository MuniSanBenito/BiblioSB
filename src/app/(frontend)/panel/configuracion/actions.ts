'use server'

// ABM de catálogos y usuarios. Solo Administración (layout + access).
import { payload } from '@/lib/payload/server'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

export type ActionResult = { ok: true; id: string } | { ok: false; message: string }

type Catalogo = 'temas' | 'idiomas' | 'soportes' | 'departamentos' | 'grupos' | 'users'

function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message
  return 'No se pudo guardar. Volvé a intentar.'
}

async function requireAdmin() {
  const { user } = await payload.auth({ headers: await headers() })
  if (!user || user.role !== 'admin') return null
  return user
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

export async function saveNombreActivo(raw: {
  collection: 'temas' | 'idiomas' | 'soportes' | 'departamentos'
  id?: string
  nombre: string
  activo: boolean
  notas?: string
}): Promise<ActionResult> {
  const user = await requireAdmin()
  if (!user) return { ok: false, message: 'Solo Administración puede editar catálogos.' }

  const nombre = raw.nombre.trim()
  if (!nombre) return { ok: false, message: 'El nombre es obligatorio.' }

  const data =
    raw.collection === 'departamentos'
      ? { nombre, activo: raw.activo, notas: emptyToNull(raw.notas ?? '') }
      : { nombre, activo: raw.activo }

  try {
    const path = `/panel/configuracion/${raw.collection}`
    if (raw.id) {
      await payload.update({
        collection: raw.collection,
        id: raw.id,
        user,
        overrideAccess: false,
        data,
      })
      revalidatePath(path)
      revalidatePath(`${path}/${raw.id}`)
      return { ok: true, id: raw.id }
    }

    const doc = await payload.create({
      collection: raw.collection,
      user,
      overrideAccess: false,
      data,
    })
    revalidatePath(path)
    return { ok: true, id: String(doc.id) }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function saveGrupo(raw: {
  id?: string
  nombre: string
  maximo_prestamos: string
  dias_prestamo: string
  activo: boolean
}): Promise<ActionResult> {
  const user = await requireAdmin()
  if (!user) return { ok: false, message: 'Solo Administración puede editar grupos.' }

  const maximo = Number(raw.maximo_prestamos)
  const dias = Number(raw.dias_prestamo)
  if (!Number.isInteger(maximo) || maximo < 1) {
    return { ok: false, message: 'El tope debe ser un entero mayor que cero.' }
  }
  if (!Number.isInteger(dias) || dias < 1) {
    return { ok: false, message: 'Los días deben ser un entero mayor que cero.' }
  }

  const data = {
    nombre: raw.nombre.trim(),
    maximo_prestamos: maximo,
    dias_prestamo: dias,
    activo: raw.activo,
  }

  try {
    if (raw.id) {
      await payload.update({
        collection: 'grupos',
        id: raw.id,
        user,
        overrideAccess: false,
        data,
      })
      revalidatePath('/panel/configuracion/grupos')
      revalidatePath(`/panel/configuracion/grupos/${raw.id}`)
      return { ok: true, id: raw.id }
    }

    const doc = await payload.create({
      collection: 'grupos',
      user,
      overrideAccess: false,
      data,
    })
    revalidatePath('/panel/configuracion/grupos')
    return { ok: true, id: String(doc.id) }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function saveUsuario(raw: {
  id?: string
  name: string
  email: string
  password: string
  role: 'admin' | 'mostrador'
}): Promise<ActionResult> {
  const user = await requireAdmin()
  if (!user) return { ok: false, message: 'Solo Administración puede editar usuarios.' }

  const name = raw.name.trim()
  const email = raw.email.trim()
  if (!name || !email) return { ok: false, message: 'Nombre y email son obligatorios.' }

  try {
    if (raw.id) {
      const data: { name: string; email: string; role: 'admin' | 'mostrador'; password?: string } =
        {
          name,
          email,
          role: raw.role,
        }
      if (raw.password.trim()) data.password = raw.password

      await payload.update({
        collection: 'users',
        id: raw.id,
        user,
        overrideAccess: false,
        data,
      })
      revalidatePath('/panel/configuracion/usuarios')
      revalidatePath(`/panel/configuracion/usuarios/${raw.id}`)
      return { ok: true, id: raw.id }
    }

    if (!raw.password.trim()) return { ok: false, message: 'La clave es obligatoria en el alta.' }

    const doc = await payload.create({
      collection: 'users',
      user,
      overrideAccess: false,
      data: {
        name,
        email,
        password: raw.password,
        role: raw.role,
      },
    })
    revalidatePath('/panel/configuracion/usuarios')
    return { ok: true, id: String(doc.id) }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export type { Catalogo }
