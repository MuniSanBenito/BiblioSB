'use server'

// Alta, edición y copia de materiales. Auth en cada llamada.
import { payload } from '@/lib/payload/server'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'

export type MaterialFormData = {
  signatura: string
  titulo: string
  autor: string
  autor2: string
  editorial: string
  isbn: string
  coleccion: string
  edicion: string
  lugar_impresion: string
  anio_impresion: string
  temas: string[]
  idioma: string
  soporte: string
  enlace: string
  notas: string
  fecha_alta: string
  dado_de_baja: boolean
  no_prestable: boolean
}

export type MaterialActionResult = { ok: true; id: string } | { ok: false; message: string }

function emptyToNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function parseOptionalInt(value: string): number | null {
  const trimmed = value.trim()
  if (trimmed === '') return null
  const n = Number(trimmed)
  return Number.isInteger(n) ? n : null
}

function toDate(value: string): string | null {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function relationId(value: unknown): string | undefined {
  if (typeof value === 'string' && value) return value
  if (typeof value === 'number') return String(value)
  return undefined
}

function formToData(raw: MaterialFormData, opts: { includeFlags: boolean }) {
  const anio = parseOptionalInt(raw.anio_impresion)

  return {
    signatura: raw.signatura.trim(),
    titulo: raw.titulo.trim(),
    autor: emptyToNull(raw.autor),
    autor2: emptyToNull(raw.autor2),
    editorial: emptyToNull(raw.editorial),
    isbn: emptyToNull(raw.isbn),
    coleccion: emptyToNull(raw.coleccion),
    edicion: emptyToNull(raw.edicion),
    lugar_impresion: emptyToNull(raw.lugar_impresion),
    anio_impresion: anio,
    temas: raw.temas,
    idioma: raw.idioma,
    soporte: raw.soporte,
    enlace: emptyToNull(raw.enlace),
    notas: emptyToNull(raw.notas),
    fecha_alta: toDate(raw.fecha_alta),
    ...(opts.includeFlags
      ? { dado_de_baja: raw.dado_de_baja, no_prestable: raw.no_prestable }
      : {}),
  }
}

function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message
  return 'No se pudo guardar. Volvé a intentar.'
}

async function requireUser() {
  const { user } = await payload.auth({ headers: await headers() })
  return user
}

export async function createMaterial(raw: MaterialFormData): Promise<MaterialActionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión para guardar.' }

  try {
    const doc = await payload.create({
      collection: 'materiales',
      user,
      overrideAccess: false,
      data: {
        ...formToData(raw, { includeFlags: false }),
        origen: 'nuevo',
      },
    })

    revalidatePath('/panel/materiales')
    revalidatePath(`/panel/materiales/${doc.id}`)
    return { ok: true, id: String(doc.id) }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function updateMaterial(
  id: string,
  raw: MaterialFormData,
): Promise<MaterialActionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión para guardar.' }
  if (!id) return { ok: false, message: 'Falta el identificador del material.' }

  try {
    await payload.update({
      collection: 'materiales',
      id,
      user,
      overrideAccess: false,
      data: formToData(raw, { includeFlags: true }),
    })

    revalidatePath('/panel/materiales')
    revalidatePath(`/panel/materiales/${id}`)
    return { ok: true, id }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}

export async function copyMaterial(id: string): Promise<MaterialActionResult> {
  const user = await requireUser()
  if (!user) return { ok: false, message: 'Tenés que iniciar sesión para copiar.' }
  if (!id) return { ok: false, message: 'Falta el identificador del material.' }

  try {
    const src = await payload.findByID({
      collection: 'materiales',
      id,
      depth: 0,
      user,
      overrideAccess: false,
    })

    const temas = (src.temas ?? []).flatMap((tema) => {
      const temaID = relationId(tema)
      return temaID ? [temaID] : []
    })

    const idioma = relationId(src.idioma)
    const soporte = relationId(src.soporte)
    if (!idioma || !soporte) {
      return { ok: false, message: 'La ficha no tiene idioma o soporte para copiar.' }
    }

    const doc = await payload.create({
      collection: 'materiales',
      user,
      overrideAccess: false,
      data: {
        origen: 'nuevo',
        fecha_alta: src.fecha_alta ?? null,
        signatura: src.signatura,
        titulo: src.titulo,
        autor: src.autor ?? null,
        autor2: src.autor2 ?? null,
        editorial: src.editorial ?? null,
        isbn: src.isbn ?? null,
        coleccion: src.coleccion ?? null,
        edicion: src.edicion ?? null,
        lugar_impresion: src.lugar_impresion ?? null,
        anio_impresion: src.anio_impresion ?? null,
        temas,
        idioma,
        soporte,
        enlace: src.enlace ?? null,
        notas: src.notas ?? null,
      },
    })

    revalidatePath('/panel/materiales')
    revalidatePath(`/panel/materiales/${doc.id}`)
    return { ok: true, id: String(doc.id) }
  } catch (error) {
    console.error(error)
    return { ok: false, message: errorMessage(error) }
  }
}
