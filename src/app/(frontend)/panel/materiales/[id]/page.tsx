import { loadMaterialCatalog, relationId } from '@/app/(frontend)/panel/materiales/catalog'
import { payload } from '@/lib/payload/server'
import { socioEtiqueta } from '@/lib/socio-etiqueta'
import { MaterialCirculacion } from '@/ui/organisms/material-circulacion/material-circulacion'
import { MaterialEditForm } from '@/ui/organisms/material-edit-form/material-edit-form'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import styles from './page.module.css'

type PageProps = {
  params: Promise<{ id: string }>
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
  origen: true,
  fecha_alta: true,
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
  temas: true,
  idioma: true,
  soporte: true,
  enlace: true,
  notas: true,
  dado_de_baja: true,
  no_prestable: true,
} as const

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

  const catalog = await loadMaterialCatalog()
  const temaIDs = (material.temas ?? []).flatMap((tema) => {
    const temaID = relationId(tema)
    return temaID ? [temaID] : []
  })

  // Temas inactivos que ya están en la ficha siguen visibles para no perderlos.
  const missingTemas = temaIDs.filter((temaID) => !catalog.temas.some((item) => item.id === temaID))
  if (missingTemas.length > 0) {
    const extra = await payload.find({
      collection: 'temas',
      depth: 0,
      limit: missingTemas.length,
      overrideAccess: true,
      where: { id: { in: missingTemas } },
      select: { nombre: true },
    })
    catalog.temas = [
      ...catalog.temas,
      ...extra.docs.map((doc) => ({ id: String(doc.id), nombre: doc.nombre })),
    ]
  }

  let estadoTexto = 'En sala'
  let prestamoAbiertoId: string | undefined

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

  if (material.dado_de_baja) {
    estadoTexto = 'Dado de baja'
  } else if (material.no_prestable) {
    estadoTexto = 'Solo consulta en sala'
  } else if (prestamoAbierto) {
    prestamoAbiertoId = String(prestamoAbierto.id)
    const socioID = relationId(prestamoAbierto.socio)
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
    estadoTexto = `Prestado · ${socioLabel} · vence ${fechaCorta(prestamoAbierto.fecha_vencimiento)}`
  }

  const puedePrestar = !material.dado_de_baja && !material.no_prestable && !prestamoAbiertoId

  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/materiales">Volver</Link>
      </p>
      <h1 id="ficha-material-titulo">{material.titulo}</h1>
      <p className={styles.estado}>{estadoTexto}</p>
      <MaterialCirculacion
        materialId={id}
        puedePrestar={puedePrestar}
        prestamoAbiertoId={prestamoAbiertoId}
      />
      <MaterialEditForm
        mode="edit"
        id={id}
        temaOptions={catalog.temas}
        idiomaOptions={catalog.idiomas}
        soporteOptions={catalog.soportes}
        initial={{
          numero_registro: material.numero_registro,
          origen: material.origen,
          signatura: material.signatura,
          titulo: material.titulo,
          autor: material.autor ?? '',
          autor2: material.autor2 ?? '',
          editorial: material.editorial ?? '',
          isbn: material.isbn ?? '',
          coleccion: material.coleccion ?? '',
          edicion: material.edicion ?? '',
          lugar_impresion: material.lugar_impresion ?? '',
          anio_impresion:
            cell(material.anio_impresion) === '—' ? '' : String(material.anio_impresion),
          temas: temaIDs,
          idioma: relationId(material.idioma) ?? '',
          soporte: relationId(material.soporte) ?? '',
          enlace: material.enlace ?? '',
          notas: material.notas ?? '',
          fecha_alta: material.fecha_alta ?? '',
          dado_de_baja: Boolean(material.dado_de_baja),
          no_prestable: Boolean(material.no_prestable),
        }}
      />
    </article>
  )
}
