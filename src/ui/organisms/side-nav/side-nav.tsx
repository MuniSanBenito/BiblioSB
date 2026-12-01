'use client'

// Secciones del panel: enlaces principales a la izquierda.
import { usePanelUser } from '@/context/panel-user-context'
import { NavLink } from '@/ui/atoms/nav-link/nav-link'
import { Toast } from '@/ui/molecules/toast/toast'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import styles from './side-nav.module.css'

const MAIN_LINKS = [
  { href: '/panel', label: 'Inicio', exact: true },
  { href: '/panel/materiales', label: 'Materiales', exact: false },
  { href: '/panel/socios', label: 'Socios', exact: false },
  { href: '/panel/prestamos', label: 'Préstamos', exact: false },
  { href: '/panel/ciudadanos', label: 'Ciudadanos', exact: false },
] as const

export const panelMenuId = 'panel-menu'

type SideNavProps = {
  hidden: boolean
  onNavigate: () => void
}

export function SideNav({ hidden, onNavigate }: SideNavProps) {
  const user = usePanelUser()
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const handleSignOut = async () => {
    if (pending) {
      return
    }

    setError('')
    setPending(true)

    try {
      const req = await fetch('/api/users/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (req.ok) {
        router.replace('/')
        router.refresh()
      } else {
        throw new Error('No se pudo cerrar la sesión. Volvé a intentar.')
      }
    } catch (error) {
      console.error(error)
      setError('No se pudo cerrar la sesión. Volvé a intentar.')
      setPending(false)
    }
  }

  return (
    <aside id={panelMenuId} className={styles.aside} hidden={hidden}>
      <div>
        <p className={styles.place}>San Benito</p>
        <p className={styles.service}>Biblioteca municipal</p>
      </div>
      <nav aria-label="Secciones del panel">
        <ul className={styles.list}>
          {MAIN_LINKS.map((item) => (
            <li key={item.href}>
              <NavLink
                href={item.href}
                className={styles.link}
                activeProps={{ className: `${styles.link} ${styles.current}` }}
                exact={item.exact}
                onClick={onNavigate}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
          {user.role === 'admin' ? (
            <li>
              <NavLink
                href="/panel/configuracion"
                className={styles.link}
                activeProps={{ className: `${styles.link} ${styles.current}` }}
                onClick={onNavigate}
              >
                Configuración
              </NavLink>
            </li>
          ) : null}
        </ul>
      </nav>
      <div className={styles.signOut}>
        {error ? <Toast message={error} onClose={() => setError('')} /> : null}
        <button
          type="button"
          className={styles.signOutButton}
          disabled={pending}
          onClick={handleSignOut}
        >
          {pending ? 'Cerrando sesión' : 'Cerrar sesión'}
        </button>
      </div>
    </aside>
  )
}
