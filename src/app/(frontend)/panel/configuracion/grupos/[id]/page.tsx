import { payload } from '@/lib/payload/server'
import { GrupoForm } from '@/ui/organisms/grupo-form/grupo-form'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import styles from '../../../materiales/[id]/page.module.css'

type PageProps = { params: Promise<{ id: string }> }

export default async function Page({ params }: PageProps) {
  const { id } = await params
  let doc
  try {
    doc = await payload.findByID({
      collection: 'grupos',
      id,
      depth: 0,
      overrideAccess: true,
      select: { nombre: true, activo: true, maximo_prestamos: true, dias_prestamo: true },
    })
  } catch {
    notFound()
  }

  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/configuracion/grupos">Volver</Link>
      </p>
      <h1>{doc.nombre}</h1>
      <GrupoForm
        id={id}
        nombre={doc.nombre}
        maximo_prestamos={String(doc.maximo_prestamos)}
        dias_prestamo={String(doc.dias_prestamo)}
        activo={doc.activo !== false}
      />
    </article>
  )
}
