// Roles de staff: valores de schema y labels de UI (§2.6).
export const STAFF_ROLES = [
  { label: 'Administración', value: 'admin' },
  { label: 'Mostrador', value: 'mostrador' },
] as const

export type StaffRole = (typeof STAFF_ROLES)[number]
