import { payload } from '@/lib/payload/server'
import { NombreActivoForm } from '@/ui/organisms/nombre-activo-form/nombre-activo-form'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import styles from '../../../materiales/[id]/page.module.css'

type PageProps = { params: Promise<{ id: string }> }

export default async function Page({ params }: PageProps) {
  const { id } = await params
  let doc
  try {
    doc = await payload.findByID({
      collection: 'departamentos',
      id,
      depth: 0,
      overrideAccess: true,
      select: { nombre: true, activo: true, notas: true },
    })
  } catch {
    notFound()
  }

  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/configuracion/departamentos">Volver</Link>
      </p>
      <h1>{doc.nombre}</h1>
      <NombreActivoForm
        collection="departamentos"
        id={id}
        nombre={doc.nombre}
        activo={doc.activo !== false}
        notas={doc.notas ?? ''}
        showNotas
      />
    </article>
  )
}
