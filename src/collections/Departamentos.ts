// Áreas internas que pueden ser socio (vínculo departamento), sin borrar historial.
import type { CollectionConfig } from 'payload'

export const DepartamentosCollection: CollectionConfig = {
  slug: 'departamentos',
  admin: {
    description: 'Áreas de la municipalidad que prestan como socio, con datos vivos propios.',
  },
  access: {
    // Baja lógica con activo: no se borra para no romper socios vinculados.
    delete: () => false,
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        description: 'Nombre único del área, por ejemplo Secretaría de Cultura.',
      },
    },
    {
      name: 'notas',
      type: 'textarea',
      admin: {
        description: 'Notas internas opcionales sobre el departamento.',
      },
    },
    {
      name: 'activo',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Permite dejar de ofrecer el área sin quitar socios que ya la usan.',
      },
    },
  ],
}
