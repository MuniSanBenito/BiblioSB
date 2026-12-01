import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'
import { DepartamentosCollection } from './collections/Departamentos'
import { GruposCollection } from './collections/Grupos'
import { IdiomasCollection } from './collections/Idiomas'
import { MaterialesCollection } from './collections/Materiales'
import { PrestamosCollection } from './collections/Prestamos'
import { SociosCollection } from './collections/Socios'
import { SoportesCollection } from './collections/Soportes'
import { TemasCollection } from './collections/Temas'
import { UsersCollection } from './collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: UsersCollection.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      providers: ['/context/admin-guard-provider#AdminGuardProvider'],
    },
  },
  collections: [
    DepartamentosCollection,
    GruposCollection,
    IdiomasCollection,
    MaterialesCollection,
    PrestamosCollection,
    SociosCollection,
    SoportesCollection,
    TemasCollection,
    UsersCollection,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  sharp,
  plugins: [],
  // Semillas idempotentes: tema de migración y grupos de política (§2.2–§2.3).
  onInit: async (payload) => {
    const nombreTema = 'SIN CLASIFICAR'

    const temaExistente = await payload.find({
      collection: 'temas',
      where: { nombre: { equals: nombreTema } },
      limit: 1,
      overrideAccess: true,
    })

    if (temaExistente.docs.length === 0) {
      await payload.create({
        collection: 'temas',
        data: { nombre: nombreTema, activo: true },
        overrideAccess: true,
      })
    }

    const gruposSemilla = [
      { nombre: 'Vecino', maximo_prestamos: 8, dias_prestamo: 30, activo: true },
      { nombre: 'Docente', maximo_prestamos: 9, dias_prestamo: 30, activo: true },
      { nombre: 'Departamento', maximo_prestamos: 10, dias_prestamo: 30, activo: true },
    ]

    for (const grupo of gruposSemilla) {
      const grupoExistente = await payload.find({
        collection: 'grupos',
        where: { nombre: { equals: grupo.nombre } },
        limit: 1,
        overrideAccess: true,
      })

      if (grupoExistente.docs.length > 0) {
        continue
      }

      await payload.create({
        collection: 'grupos',
        data: grupo,
        overrideAccess: true,
      })
    }
  },
})
