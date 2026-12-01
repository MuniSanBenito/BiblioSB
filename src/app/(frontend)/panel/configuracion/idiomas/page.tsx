import { payload } from '@/lib/payload/server'
import { CatalogTable } from '@/ui/organisms/catalog-table/catalog-table'
import Link from 'next/link'
import styles from '../../materiales/page.module.css'

export default async function Page() {
  const result = await payload.find({
    collection: 'idiomas',
    depth: 0,
    limit: 500,
    sort: 'nombre',
    overrideAccess: true,
    select: { nombre: true, activo: true },
  })

  return (
    <article>
      <div className={styles.header}>
        <h1>Idiomas</h1>
        <Link className={styles.nuevo} href="/panel/configuracion/idiomas/nuevo">
          Nuevo
        </Link>
      </div>
      <p>
        <Link href="/panel/configuracion">Volver a configuración</Link>
      </p>
      <CatalogTable
        caption="Idiomas"
        basePath="/panel/configuracion/idiomas"
        docs={result.docs.map((doc) => ({
          id: String(doc.id),
          nombre: doc.nombre,
          activo: doc.activo === false ? 'No' : 'Sí',
        }))}
      />
    </article>
  )
}
