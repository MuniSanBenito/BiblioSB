import { loadMaterialCatalog } from '@/app/(frontend)/panel/materiales/catalog'
import { MaterialEditForm } from '@/ui/organisms/material-edit-form/material-edit-form'
import Link from 'next/link'
import styles from '../[id]/page.module.css'

export default async function Page() {
  const catalog = await loadMaterialCatalog()

  return (
    <article className={styles.article}>
      <p className={styles.back}>
        <Link href="/panel/materiales">Volver</Link>
      </p>
      <h1 id="ficha-material-titulo">Nuevo material</h1>
      <MaterialEditForm
        mode="create"
        temaOptions={catalog.temas}
        idiomaOptions={catalog.idiomas}
        soporteOptions={catalog.soportes}
        initial={{
          origen: 'nuevo',
          signatura: '',
          titulo: '',
          autor: '',
          autor2: '',
          editorial: '',
          isbn: '',
          coleccion: '',
          edicion: '',
          lugar_impresion: '',
          anio_impresion: '',
          temas: [],
          idioma: '',
          soporte: '',
          enlace: '',
          notas: '',
          fecha_alta: '',
          dado_de_baja: false,
          no_prestable: false,
        }}
      />
    </article>
  )
}
