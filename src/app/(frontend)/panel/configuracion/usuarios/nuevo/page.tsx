import { UsuarioForm } from '@/ui/organisms/usuario-form/usuario-form'
import Link from 'next/link'
import styles from '../../../materiales/[id]/page.module.css'

export default function Page() {
  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/configuracion/usuarios">Volver</Link>
      </p>
      <h1>Nuevo usuario</h1>
      <UsuarioForm name="" email="" role="mostrador" />
    </article>
  )
}
