// Alta de un contribuyente en la API externa.
import type { CiudadanoEditData } from '@/app/(frontend)/panel/ciudadanos/[id]/actions'
import { CiudadanoEditForm } from '@/ui/organisms/ciudadano-edit-form/ciudadano-edit-form'
import Link from 'next/link'
import styles from '../[id]/page.module.css'

const EMPTY: CiudadanoEditData = {
  nombre: null,
  domicilio: null,
  tipo_documento: null,
  numero_documento: null,
  cuit: null,
  email: null,
  domicilio_altura: null,
  domicilio_calle_secundaria: null,
  domicilio_torre: null,
  domicilio_piso: null,
  domicilio_depto: null,
  sexo: null,
  nacionalidad: null,
  fecha_nacimiento: null,
  email_secundario: null,
  telefono_web: null,
  telefono_secundario: null,
}

export default function Page() {
  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/ciudadanos">Volver al listado</Link>
      </p>
      <h1 id="nuevo-ciudadano-titulo">Nuevo ciudadano</h1>
      <CiudadanoEditForm mode="create" initial={EMPTY} />
    </article>
  )
}
