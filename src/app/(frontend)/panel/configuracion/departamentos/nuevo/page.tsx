import { NombreActivoForm } from '@/ui/organisms/nombre-activo-form/nombre-activo-form'
import Link from 'next/link'
import styles from '../../../materiales/[id]/page.module.css'

export default function Page() {
  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/configuracion/departamentos">Volver</Link>
      </p>
      <h1>Nuevo departamento</h1>
      <NombreActivoForm collection="departamentos" nombre="" activo showNotas />
    </article>
  )
}
