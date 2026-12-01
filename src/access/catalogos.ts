import type { Access, CollectionConfig } from 'payload'

// Cualquier usuario de staff autenticado.
export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)

// Solo Administración (ABM de listas).
export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin'

// Mostrador lee; Administración crea/edita; nadie borra.
export const catalogosAccess: CollectionConfig['access'] = {
  read: isLoggedIn,
  create: isAdmin,
  update: isAdmin,
  delete: () => false,
}
