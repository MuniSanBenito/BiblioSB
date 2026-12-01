import { payload } from '@/lib/payload/server'
import { CatalogTable } from '@/ui/organisms/catalog-table/catalog-table'
import Link from 'next/link'
import styles from '../../materiales/page.module.css'

export default async function Page() {
  const result = await payload.find({
    collection: 'soportes',
    depth: 0,
    limit: 500,
    sort: 'nombre',
    overrideAccess: true,
    select: { nombre: true, activo: true },
  })

  return (
    <article>
      <div className={styles.header}>
        <h1>Soportes</h1>
        <Link className={styles.nuevo} href="/panel/configuracion/soportes/nuevo">
          Nuevo
        </Link>
      </div>
      <p>
        <Link href="/panel/configuracion">Volver a configuración</Link>
      </p>
      <CatalogTable
        caption="Soportes"
        basePath="/panel/configuracion/soportes"
        docs={result.docs.map((doc) => ({
          id: String(doc.id),
          nombre: doc.nombre,
          activo: doc.activo === false ? 'No' : 'Sí',
        }))}
      />
    </article>
  )
}
