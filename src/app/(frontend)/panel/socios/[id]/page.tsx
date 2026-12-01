import { relationId, socioEtiqueta } from '@/lib/socio-etiqueta'
import { globalSdk } from '@/lib/payload/global-sdk'
import { payload } from '@/lib/payload/server'
import { SocioCirculacion } from '@/ui/organisms/socio-circulacion/socio-circulacion'
import { SocioEditForm } from '@/ui/organisms/socio-edit-form/socio-edit-form'
import { SocioHistorialTable } from '@/ui/organisms/socio-historial-table/socio-historial-table'
import { SocioVincularForm } from '@/ui/organisms/socio-vincular-form/socio-vincular-form'
import Link from 'next/link'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import styles from '../../materiales/[id]/page.module.css'

type PageProps = {
  params: Promise<{ id: string }>
}

function fechaCorta(value: string | null | undefined) {
  if (!value) return '—'
  return value.slice(0, 10)
}

const loadSocio = cache(async (id: string) => {
  try {
    return await payload.findByID({
      collection: 'socios',
      id,
      depth: 0,
      overrideAccess: true,
      select: {
        numero_socio_legado: true,
        vinculo: true,
        ciudadano_id: true,
        departamento: true,
        grupo: true,
        notas: true,
        activo: true,
        origen: true,
      },
    })
  } catch {
    return null
  }
})

export default async function Page({ params }: PageProps) {
  const { id } = await params
  const socio = await loadSocio(id)
  if (!socio) notFound()

  const [grupos, etiqueta] = await Promise.all([
    payload.find({
      collection: 'grupos',
      depth: 0,
      limit: 100,
      sort: 'nombre',
      overrideAccess: true,
      select: { nombre: true, activo: true },
    }),
    socioEtiqueta(socio),
  ])

  const grupoID = relationId(socio.grupo) ?? ''
  const grupoOptions = grupos.docs.map((doc) => ({ id: String(doc.id), nombre: doc.nombre }))
  if (grupoID && !grupoOptions.some((item) => item.id === grupoID)) {
    try {
      const actual = await payload.findByID({
        collection: 'grupos',
        id: grupoID,
        depth: 0,
        overrideAccess: true,
        select: { nombre: true },
      })
      grupoOptions.push({ id: grupoID, nombre: actual.nombre })
    } catch {
      // Grupo borrado: el select exigirá elegir uno activo.
    }
  }

  const prestamos = await payload.find({
    collection: 'prestamos',
    depth: 0,
    limit: 100,
    sort: '-fecha_prestamo',
    overrideAccess: true,
    where: { socio: { equals: id } },
    select: {
      material: true,
      estado: true,
      fecha_prestamo: true,
      fecha_vencimiento: true,
    },
  })

  const historial = await Promise.all(
    prestamos.docs.map(async (doc) => {
      const materialID = relationId(doc.material) ?? ''
      let titulo = materialID
      if (materialID) {
        try {
          const material = await payload.findByID({
            collection: 'materiales',
            id: materialID,
            depth: 0,
            overrideAccess: true,
            select: { titulo: true, numero_registro: true },
          })
          titulo = `${material.numero_registro ?? ''} · ${material.titulo}`.trim()
        } catch {
          titulo = materialID
        }
      }
      return {
        id: String(doc.id),
        materialId: materialID,
        material: titulo,
        estado: doc.estado,
        fechaPrestamo: fechaCorta(doc.fecha_prestamo),
        fechaVencimiento: fechaCorta(doc.fecha_vencimiento),
      }
    }),
  )

  let vivo: { href?: string; texto: string } = { texto: etiqueta.label }
  if (socio.vinculo === 'ciudadano' && socio.ciudadano_id) {
    vivo = { href: `/panel/ciudadanos/${socio.ciudadano_id}`, texto: etiqueta.label }
    try {
      const ciudadano = (await globalSdk.findByID({
        collection: 'contribuyentes',
        id: socio.ciudadano_id,
        select: { nombre: true },
      })) as { nombre?: string | null }
      if (ciudadano.nombre?.trim()) vivo.texto = ciudadano.nombre.trim()
    } catch {
      // Ya se usó la etiqueta de fallback.
    }
  }

  const sinVincular = etiqueta.sinVincular

  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/socios">Volver</Link>
      </p>
      <h1>{vivo.texto}</h1>
      {sinVincular ? (
        <p className={styles.estado}>Sin vincular · no se pueden abrir préstamos nuevos</p>
      ) : null}
      {vivo.href ? (
        <p>
          <Link href={vivo.href}>Ver ciudadano</Link>
        </p>
      ) : null}
      {socio.numero_socio_legado != null ? (
        <p className={styles.estado}>Nº socio legado {socio.numero_socio_legado}</p>
      ) : null}
      {sinVincular ? <SocioVincularForm id={id} /> : null}
      <SocioCirculacion
        socioId={id}
        puedePrestar={!sinVincular && socio.activo !== false}
        abiertos={historial
          .filter((row) => row.estado === 'prestado')
          .map((row) => ({ id: row.id, label: row.material }))}
      />
      <SocioEditForm
        id={id}
        grupo={grupoID}
        notas={socio.notas ?? ''}
        activo={socio.activo !== false}
        grupos={grupoOptions}
      />
      <SocioHistorialTable docs={historial} />
    </article>
  )
}
