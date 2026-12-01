// Opciones activas de temas, idiomas y soportes para el formulario de material.
import { payload } from '@/lib/payload/server'

export type CatalogOption = { id: string; nombre: string }

const SELECT = { nombre: true } as const

export async function loadMaterialCatalog() {
  const [temas, idiomas, soportes] = await Promise.all([
    payload.find({
      collection: 'temas',
      depth: 0,
      limit: 500,
      sort: 'nombre',
      overrideAccess: true,
      where: { activo: { not_equals: false } },
      select: SELECT,
    }),
    payload.find({
      collection: 'idiomas',
      depth: 0,
      limit: 500,
      sort: 'nombre',
      overrideAccess: true,
      where: { activo: { not_equals: false } },
      select: SELECT,
    }),
    payload.find({
      collection: 'soportes',
      depth: 0,
      limit: 500,
      sort: 'nombre',
      overrideAccess: true,
      where: { activo: { not_equals: false } },
      select: SELECT,
    }),
  ])

  return {
    temas: temas.docs.map((doc) => ({ id: String(doc.id), nombre: doc.nombre })),
    idiomas: idiomas.docs.map((doc) => ({ id: String(doc.id), nombre: doc.nombre })),
    soportes: soportes.docs.map((doc) => ({ id: String(doc.id), nombre: doc.nombre })),
  }
}

export function relationId(value: unknown): string | undefined {
  if (typeof value === 'string' && value) return value
  if (typeof value === 'number') return String(value)
  return undefined
}
