import { payload } from '@/lib/payload/server'
import { headers } from 'next/headers'
import { redirect, RedirectType } from 'next/navigation'
import type { PropsWithChildren } from 'react'

// Configuración: solo Administración.
export default async function Layout({ children }: PropsWithChildren) {
  const { user } = await payload.auth({ headers: await headers() })

  if (!user || user.role !== 'admin') {
    redirect('/panel', RedirectType.replace)
  }

  return children
}
