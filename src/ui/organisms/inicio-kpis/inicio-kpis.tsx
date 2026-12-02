// Cuatro números del día; atrasos enlazan al listado filtrado.
import Link from 'next/link'
import styles from './inicio-kpis.module.css'

type InicioKpisProps = {
  enSala: number
  prestados: number
  atrasos: number
  sociosActivos: number
}

export function InicioKpis({ enSala, prestados, atrasos, sociosActivos }: InicioKpisProps) {
  return (
    <dl className={styles.kpis}>
      <div className={styles.item}>
        <dt>En sala</dt>
        <dd>{enSala}</dd>
      </div>
      <div className={styles.item}>
        <dt>Prestados</dt>
        <dd>{prestados}</dd>
      </div>
      <div className={styles.item}>
        <dt>Atrasos</dt>
        <dd>
          <Link className={styles.link} href="/panel/prestamos?estado=vencido">
            {atrasos}
          </Link>
        </dd>
      </div>
      <div className={styles.item}>
        <dt>Socios activos</dt>
        <dd>{sociosActivos}</dd>
      </div>
    </dl>
  )
}
