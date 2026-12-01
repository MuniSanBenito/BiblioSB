import { GrupoForm } from '@/ui/organisms/grupo-form/grupo-form'
import Link from 'next/link'
import styles from '../../../materiales/[id]/page.module.css'

export default function Page() {
  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/configuracion/grupos">Volver</Link>
      </p>
      <h1>Nuevo grupo</h1>
      <GrupoForm nombre="" maximo_prestamos="8" dias_prestamo="30" activo />
    </article>
  )
}
