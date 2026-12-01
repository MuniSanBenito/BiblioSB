import { payload } from '@/lib/payload/server'
import { UsuarioForm } from '@/ui/organisms/usuario-form/usuario-form'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import styles from '../../../materiales/[id]/page.module.css'

type PageProps = { params: Promise<{ id: string }> }

export default async function Page({ params }: PageProps) {
  const { id } = await params
  let doc
  try {
    doc = await payload.findByID({
      collection: 'users',
      id,
      depth: 0,
      overrideAccess: true,
      select: { name: true, email: true, role: true },
    })
  } catch {
    notFound()
  }

  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/configuracion/usuarios">Volver</Link>
      </p>
      <h1>{doc.name}</h1>
      <UsuarioForm id={id} name={doc.name} email={doc.email} role={doc.role} />
    </article>
  )
}
