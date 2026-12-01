// Etiqueta visible de un socio: ciudadano, departamento o nº legado.
import { globalSdk } from '@/lib/payload/global-sdk'
import { payload } from '@/lib/payload/server'

export function relationId(value: unknown): string | undefined {
  if (typeof value === 'string' && value) return value
  if (typeof value === 'number') return String(value)
  return undefined
}

export async function socioEtiqueta(socio: {
  vinculo?: 'ciudadano' | 'departamento' | null
  ciudadano_id?: string | null
  departamento?: unknown
  numero_socio_legado?: number | null
}): Promise<{ label: string; sinVincular: boolean }> {
  if (socio.vinculo === 'departamento') {
    const departamentoID = relationId(socio.departamento)
    if (departamentoID) {
      try {
        const departamento = await payload.findByID({
          collection: 'departamentos',
          id: departamentoID,
          depth: 0,
          overrideAccess: true,
          select: { nombre: true },
        })
        if (departamento.nombre) return { label: departamento.nombre, sinVincular: false }
      } catch {
        // El área pudo dejar de existir; se cae al número legado.
      }
    }
  }

  if (socio.vinculo === 'ciudadano' && socio.ciudadano_id) {
    try {
      const ciudadano = (await globalSdk.findByID({
        collection: 'contribuyentes',
        id: socio.ciudadano_id,
        select: { nombre: true },
      })) as { nombre?: string | null }
      if (ciudadano.nombre?.trim()) {
        return { label: ciudadano.nombre.trim(), sinVincular: false }
      }
    } catch {
      // Padrón externo no disponible.
    }
  }

  const numero = socio.numero_socio_legado
  const sinVincular = socio.vinculo !== 'departamento' && !socio.ciudadano_id
  if (numero != null) {
    return {
      label: sinVincular ? `${numero} · Sin vincular` : String(numero),
      sinVincular,
    }
  }

  return { label: sinVincular ? 'Sin vincular' : 'Socio', sinVincular }
}
