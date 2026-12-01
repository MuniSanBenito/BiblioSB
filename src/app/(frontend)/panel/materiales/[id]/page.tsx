import { globalSdk } from '@/lib/payload/global-sdk'
import { payload } from '@/lib/payload/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import styles from './page.module.css'

type PageProps = {
  params: Promise<{ id: string }>
}

function relationId(value: unknown): string | undefined {
  if (typeof value === 'string' && value) return value
  if (typeof value === 'number') return String(value)
  return undefined
}

function cell(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}

function fechaCorta(value: string | null | undefined) {
  if (!value) return '—'
  return value.slice(0, 10)
}

const MATERIAL_SELECT = {
  numero_registro: true,
  titulo: true,
  autor: true,
  autor2: true,
  signatura: true,
  editorial: true,
  isbn: true,
  coleccion: true,
  edicion: true,
  lugar_impresion: true,
  anio_impresion: true,
  enlace: true,
  notas: true,
  dado_de_baja: true,
  no_prestable: true,
} as const

async function socioEtiqueta(socioRef: unknown): Promise<string> {
  const socioID = relationId(socioRef)
  if (!socioID) return 'Socio'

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

  if (socio.vinculo === 'departamento') {
    const departamentoID = relationId(socio.departamento)
    if (departamentoID) {
      const departamento = await payload.findByID({
        collection: 'departamentos',
        id: departamentoID,
        depth: 0,
        overrideAccess: true,
        select: { nombre: true },
      })
      if (departamento.nombre) return departamento.nombre
    }
  }

  if (socio.vinculo === 'ciudadano' && socio.ciudadano_id) {
    try {
      const ciudadano = (await globalSdk.findByID({
        collection: 'contribuyentes',
        id: socio.ciudadano_id,
        select: { nombre: true },
      })) as { nombre?: string | null }
      if (ciudadano.nombre?.trim()) return ciudadano.nombre.trim()
    } catch {
      // Padrón externo no disponible: se usa el número de socio legado.
    }
  }

  if (socio.numero_socio_legado != null) return String(socio.numero_socio_legado)
  return 'Socio'
}

export default async function Page({ params }: PageProps) {
  const { id } = await params

  let material
  try {
    material = await payload.findByID({
      collection: 'materiales',
      id,
      depth: 0,
      overrideAccess: true,
      select: MATERIAL_SELECT,
    })
  } catch {
    notFound()
  }

  let estadoTexto = 'En sala'

  if (material.dado_de_baja) {
    estadoTexto = 'Dado de baja'
  } else if (material.no_prestable) {
    estadoTexto = 'Solo consulta en sala'
  } else {
    const prestamos = await payload.find({
      collection: 'prestamos',
      depth: 0,
      limit: 1,
      overrideAccess: true,
      where: {
        and: [{ material: { equals: id } }, { estado: { equals: 'prestado' } }],
      },
      select: {
        socio: true,
        fecha_vencimiento: true,
      },
    })

    const prestamoAbierto = prestamos.docs[0]
    if (prestamoAbierto) {
      const socio = await socioEtiqueta(prestamoAbierto.socio)
      estadoTexto = `Prestado · ${socio} · vence ${fechaCorta(prestamoAbierto.fecha_vencimiento)}`
    }
  }

  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/materiales">Volver</Link>
      </p>
      <h1>{material.titulo}</h1>
      <p className={styles.estado}>{estadoTexto}</p>
      <dl className={styles.dl}>
        <dt>Nº registro</dt>
        <dd>{cell(material.numero_registro)}</dd>
        <dt>Título</dt>
        <dd>{cell(material.titulo)}</dd>
        <dt>Autor</dt>
        <dd>{cell(material.autor)}</dd>
        <dt>Autor 2</dt>
        <dd>{cell(material.autor2)}</dd>
        <dt>Signatura</dt>
        <dd>{cell(material.signatura)}</dd>
        <dt>Editorial</dt>
        <dd>{cell(material.editorial)}</dd>
        <dt>ISBN</dt>
        <dd>{cell(material.isbn)}</dd>
        <dt>Colección</dt>
        <dd>{cell(material.coleccion)}</dd>
        <dt>Edición</dt>
        <dd>{cell(material.edicion)}</dd>
        <dt>Lugar de impresión</dt>
        <dd>{cell(material.lugar_impresion)}</dd>
        <dt>Año de impresión</dt>
        <dd>{cell(material.anio_impresion)}</dd>
        <dt>Enlace</dt>
        <dd>{cell(material.enlace)}</dd>
        <dt>Notas</dt>
        <dd>{cell(material.notas)}</dd>
      </dl>
    </article>
  )
}
