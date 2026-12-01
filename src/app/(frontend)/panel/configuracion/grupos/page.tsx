import { payload } from '@/lib/payload/server'
import { CatalogTable } from '@/ui/organisms/catalog-table/catalog-table'
import Link from 'next/link'
import styles from '../../materiales/page.module.css'

export default async function Page() {
  const result = await payload.find({
    collection: 'grupos',
    depth: 0,
    limit: 100,
    sort: 'nombre',
    overrideAccess: true,
    select: { nombre: true, activo: true, maximo_prestamos: true, dias_prestamo: true },
  })

  return (
    <article>
      <div className={styles.header}>
        <h1>Grupos</h1>
        <Link className={styles.nuevo} href="/panel/configuracion/grupos/nuevo">
          Nuevo
        </Link>
      </div>
      <p>
        <Link href="/panel/configuracion">Volver a configuración</Link>
      </p>
      <CatalogTable
        caption="Grupos"
        basePath="/panel/configuracion/grupos"
        extraLabel="Tope / días"
        docs={result.docs.map((doc) => ({
          id: String(doc.id),
          nombre: doc.nombre,
          extra: `${doc.maximo_prestamos} / ${doc.dias_prestamo}`,
          activo: doc.activo === false ? 'No' : 'Sí',
        }))}
      />
    </article>
  )
}
