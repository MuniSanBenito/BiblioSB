import { NombreActivoForm } from '@/ui/organisms/nombre-activo-form/nombre-activo-form'
import Link from 'next/link'
import styles from '../../../materiales/[id]/page.module.css'

export default function Page() {
  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/configuracion/temas">Volver</Link>
      </p>
      <h1>Nuevo tema</h1>
      <NombreActivoForm collection="temas" nombre="" activo />
    </article>
  )
}
