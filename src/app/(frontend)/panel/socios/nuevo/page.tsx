import { payload } from '@/lib/payload/server'
import { SocioCreateForm } from '@/ui/organisms/socio-create-form/socio-create-form'
import Link from 'next/link'
import styles from '../../materiales/[id]/page.module.css'

export default async function Page() {
  const [grupos, departamentos] = await Promise.all([
    payload.find({
      collection: 'grupos',
      depth: 0,
      limit: 100,
      sort: 'nombre',
      overrideAccess: true,
      where: { activo: { not_equals: false } },
      select: { nombre: true },
    }),
    payload.find({
      collection: 'departamentos',
      depth: 0,
      limit: 200,
      sort: 'nombre',
      overrideAccess: true,
      where: { activo: { not_equals: false } },
      select: { nombre: true },
    }),
  ])

  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/socios">Volver</Link>
      </p>
      <h1 id="nuevo-socio-titulo">Nuevo socio</h1>
      <SocioCreateForm
        grupos={grupos.docs.map((doc) => ({ id: String(doc.id), nombre: doc.nombre }))}
        departamentos={departamentos.docs.map((doc) => ({
          id: String(doc.id),
          nombre: doc.nombre,
        }))}
      />
    </article>
  )
}
