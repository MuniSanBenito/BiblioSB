import { payload } from '@/lib/payload/server'
import { CatalogTable } from '@/ui/organisms/catalog-table/catalog-table'
import Link from 'next/link'
import styles from '../../materiales/page.module.css'

export default async function Page() {
  const result = await payload.find({
    collection: 'users',
    depth: 0,
    limit: 100,
    sort: 'email',
    overrideAccess: true,
    select: { name: true, email: true, role: true },
  })

  return (
    <article>
      <div className={styles.header}>
        <h1>Usuarios</h1>
        <Link className={styles.nuevo} href="/panel/configuracion/usuarios/nuevo">
          Nuevo
        </Link>
      </div>
      <p>
        <Link href="/panel/configuracion">Volver a configuración</Link>
      </p>
      <CatalogTable
        caption="Usuarios"
        basePath="/panel/configuracion/usuarios"
        extraLabel="Email"
        estadoLabel="Rol"
        docs={result.docs.map((doc) => ({
          id: String(doc.id),
          nombre: doc.name || doc.email,
          extra: doc.email,
          activo: doc.role === 'admin' ? 'Administración' : 'Mostrador',
        }))}
      />
    </article>
  )
}
