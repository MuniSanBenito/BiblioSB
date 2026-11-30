// Política de préstamo por clasificación de socio: tope y días viven en el grupo.
import type { CollectionConfig } from 'payload'

export const GruposCollection: CollectionConfig = {
  slug: 'grupos',
  admin: {
    description: 'Clasificación de socio con tope de préstamos abiertos y plazo en días.',
  },
  access: {
    // Baja lógica con activo: no se borra para no romper socios que ya lo usan.
    delete: () => false,
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Nombre único del grupo, por ejemplo Vecino, Docente o Departamento.',
      },
    },
    {
      name: 'maximo_prestamos',
      type: 'number',
      required: true,
      min: 1,
      validate: (value: number | null | undefined) =>
        Number.isInteger(value) || 'Ingresá un número entero mayor que cero.',
      admin: {
        description: 'Cantidad máxima de préstamos abiertos para socios de este grupo.',
      },
    },
    {
      name: 'dias_prestamo',
      type: 'number',
      required: true,
      min: 1,
      validate: (value: number | null | undefined) =>
        Number.isInteger(value) || 'Ingresá un número entero mayor que cero.',
      admin: {
        description: 'Duración del préstamo en días para socios de este grupo.',
      },
    },
    {
      name: 'activo',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Permite dejar de ofrecer el grupo sin cambiar socios que ya lo usan.',
      },
    },
  ],
}
