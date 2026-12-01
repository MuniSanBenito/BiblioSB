import { payload } from '@/lib/payload/server'
import { headers } from 'next/headers'
import { redirect, RedirectType } from 'next/navigation'

// Solo Administración; Mostrador vuelve al inicio.
export default async function Page() {
  const { user } = await payload.auth({ headers: await headers() })

  if (!user || user.role !== 'admin') {
    redirect('/panel', RedirectType.replace)
  }

  return (
    <article>
      <h1>Configuración</h1>
    </article>
  )
}
