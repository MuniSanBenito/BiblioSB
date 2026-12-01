import Link from 'next/link'
import styles from './page.module.css'

const ITEMS = [
  { href: '/panel/configuracion/grupos', label: 'Grupos' },
  { href: '/panel/configuracion/temas', label: 'Temas' },
  { href: '/panel/configuracion/idiomas', label: 'Idiomas' },
  { href: '/panel/configuracion/soportes', label: 'Soportes' },
  { href: '/panel/configuracion/departamentos', label: 'Departamentos' },
  { href: '/panel/configuracion/usuarios', label: 'Usuarios' },
] as const

export default function Page() {
  return (
    <article>
      <h1>Configuración</h1>
      <nav aria-label="Catálogos">
        <ul className={styles.list}>
          {ITEMS.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  )
}
