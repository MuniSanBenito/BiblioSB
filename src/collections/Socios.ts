// Esta colección separa al socio de su ciudadano correspondiente en la API externa.
import { circulacionAccess } from '@/access/catalogos'
import type { CollectionConfig } from 'payload'

export const SociosCollection: CollectionConfig = {
  // Slug que Payload usa en la API y en las relaciones de préstamos.
  slug: 'socios',
  admin: {
    description:
      'Personas habilitadas como socios y su vínculo opcional con el padrón externo de ciudadanos.',
  },
  // Se desactiva un socio cuando corresponda; no se borra y no se rompen sus préstamos.
  access: circulacionAccess,
  fields: [
    {
      // DNI real del ciudadano; los socios legados pueden no tenerlo todavía.
      name: 'dni',
      type: 'text',
      // Unique opcional: Mongo crea un índice sparse para los socios sin DNI.
      unique: true,
      admin: {
        description:
          'Documento normalizado, sin puntos ni ceros iniciales. Es opcional para socios legados y único cuando está informado.',
      },
    },
    {
      // El sistema viejo usaba este número como si fuera DNI, pero es solo un código interno.
      name: 'numero_socio_legado',
      type: 'number',
      // Evita duplicar el código heredado y permite que los socios nuevos no tengan uno.
      unique: true,
      admin: {
        description: 'Identificador interno del socio en el sistema viejo; no es un DNI.',
      },
    },
    {
      // ID del registro externo: no es una relación Payload porque vive en otra instancia.
      name: 'ciudadano_id',
      type: 'text',
      // Sparse: varios socios sin vincular; el ID informado no se comparte.
      unique: true,
      admin: {
        description:
          'Identificador del ciudadano en la instancia externa de Payload, si ya fue vinculado.',
      },
    },
    {
      // Discriminante: persona (ciudadano) o área (departamento). Legado puede quedar vacío.
      name: 'vinculo',
      type: 'select',
      options: [
        { label: 'Ciudadano', value: 'ciudadano' },
        { label: 'Departamento', value: 'departamento' },
      ],
      admin: {
        description:
          'Indica si el socio es una persona vinculada al padrón externo o un área municipal. Puede quedar vacío en socios legados todavía sin vincular.',
      },
    },
    {
      // Relación local al área; se usa cuando vinculo es departamento.
      name: 'departamento',
      type: 'relationship',
      relationTo: 'departamentos',
      // Un departamento, un socio; vacíos (personas) no chocan.
      unique: true,
      admin: {
        description:
          'Área municipal de esta colección cuando el vínculo es departamento. Los datos vivos del área salen de ese registro, no del socio. Vacío si el socio es persona o aún no está vinculado.',
      },
    },
    {
      // Permite distinguir los socios importados de los creados en el sistema nuevo.
      name: 'origen',
      type: 'select',
      required: true,
      // Los registros nuevos nacen con este valor; la importación debe indicar "legado".
      defaultValue: 'nuevo',
      options: [
        { label: 'Legado', value: 'legado' },
        { label: 'Nuevo', value: 'nuevo' },
      ],
      admin: {
        description:
          'Indica si el registro proviene del sistema viejo o fue creado en el sistema nuevo.',
      },
    },
    {
      // Se conserva una copia local para mostrar el historial aunque cambien datos externos.
      name: 'apellido',
      type: 'text',
      admin: {
        description:
          'Apellido del socio; puede quedar vacío para departamentos. Se conserva aunque cambie el dato externo.',
      },
    },
    {
      // Nombre de persona o denominación de área, según el vínculo.
      name: 'nombre',
      type: 'text',
      required: true,
      admin: {
        description: 'Nombre del socio, conservado en este registro aunque cambie el dato externo.',
      },
    },
    {
      // Un socio apunta a un solo grupo; de ahí salen tope y días de préstamo.
      name: 'grupo',
      type: 'relationship',
      relationTo: 'grupos',
      hasMany: false,
      required: true,
      admin: {
        description: 'Grupo de préstamo del socio (tope de abiertos y plazo). Un socio, un grupo.',
      },
    },
    {
      // Notas propias del socio; no se mezclan con las notas de cada préstamo.
      name: 'notas',
      type: 'textarea',
      admin: {
        description: 'Observaciones internas sobre el socio.',
      },
    },
    {
      // Una baja lógica conserva las relaciones y el historial del socio.
      name: 'activo',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description:
          'Indica si el socio puede operar. Desactivarlo conserva sus préstamos e historial.',
      },
    },
  ],
  hooks: {
    // Normaliza los datos y aplica las diferencias entre personas y departamentos.
    beforeValidate: [
      async ({ data, operation, originalDoc }) => {
        // Algunas operaciones de Payload pueden ejecutarse sin un objeto de datos.
        if (!data) {
          return data
        }

        // Un DNI que no llega en una actualización parcial no se toca.
        if (typeof data.dni === 'string') {
          // Se quitan separadores habituales antes de guardar el documento.
          const documento = data.dni.trim().replace(/[.\s-]/g, '')

          if (!documento) {
            // En una creación, un DNI vacío equivale a no informar el campo.
            if (operation === 'create' || !originalDoc?.dni) {
              data.dni = undefined
            }
            // En una actualización no se acepta que un DNI existente quede vacío accidentalmente.
            else {
              throw new Error('Ingresá un DNI válido para reemplazar el DNI actual.')
            }
          } else if (!/^\d+$/.test(documento)) {
            // Evita guardar letras u otros caracteres como parte de un DNI.
            throw new Error('El DNI debe contener únicamente números y separadores habituales.')
          } else {
            // Los ceros iniciales se quitan para que el mismo DNI tenga una sola representación.
            const dniNormalizado = documento.replace(/^0+/, '')

            if (!dniNormalizado) {
              throw new Error('Ingresá un DNI distinto de cero.')
            }

            data.dni = dniNormalizado
          }
        } else if (data.dni === null && originalDoc?.dni) {
          // Null explícito tampoco debe borrar silenciosamente un DNI existente.
          throw new Error('Ingresá un DNI válido para reemplazar el DNI actual.')
        }

        // En una actualización parcial, recupera los valores del documento guardado.
        const vinculo = data.vinculo ?? originalDoc?.vinculo
        const apellido = data.apellido ?? originalDoc?.apellido
        const nombre = data.nombre ?? originalDoc?.nombre

        // Personas y departamentos deben tener un nombre o denominación.
        if (!nombre?.trim()) {
          throw new Error('El socio debe tener un nombre o denominación.')
        }

        if (vinculo === 'departamento') {
          // El área no lleva apellido personal.
          data.apellido = null
        } else if (!apellido?.trim()) {
          throw new Error('El socio debe tener apellido, excepto si es un departamento.')
        }

        // La política de préstamo vive en el grupo; solo se exige que esté elegido.
        const grupo = data.grupo ?? originalDoc?.grupo

        if (!grupo) {
          throw new Error('Seleccioná un grupo para el socio.')
        }

        const origen = data.origen ?? originalDoc?.origen ?? 'nuevo'
        const ciudadanoId = data.ciudadano_id ?? originalDoc?.ciudadano_id
        const departamento = data.departamento ?? originalDoc?.departamento
        const ciudadanoIdOk = typeof ciudadanoId === 'string' && Boolean(ciudadanoId.trim())
        const departamentoOk = Boolean(departamento)

        // Alta nueva de persona: hay que elegir un ciudadano; el área usa vinculo departamento.
        if (operation === 'create' && origen === 'nuevo' && vinculo !== 'departamento') {
          if (vinculo !== 'ciudadano') {
            throw new Error('Una persona nueva debe vincularse a un ciudadano.')
          }
        }

        if (vinculo === 'ciudadano') {
          if (!ciudadanoIdOk) {
            throw new Error('Indicá el ciudadano vinculado al socio.')
          }

          data.departamento = null
        } else if (vinculo === 'departamento') {
          if (!departamentoOk) {
            throw new Error('Seleccioná un departamento.')
          }

          data.ciudadano_id = null
        }

        return data
      },
    ],
  },
}
