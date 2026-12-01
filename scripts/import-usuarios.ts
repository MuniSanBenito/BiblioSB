/// <reference types="bun" />

// Importa Usuarios.csv → socios (legado). Una vez, sobre DB limpia.
// Correr: bun --env-file=.env scripts/import-usuarios.ts
import 'dotenv/config'
import { getPayload, type Payload } from 'payload'
import config from '../src/payload.config'

const CSV_PATH = 'docs/Usuarios.csv'
const LOG_PATH = 'docs/migracion-usuarios.log'

// Parser CSV RFC4180 (campos con comillas y saltos de línea).
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const c = text[i]

    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += c
      }
    } else if (c === '"') {
      inQuotes = true
    } else if (c === ',') {
      row.push(field)
      field = ''
    } else if (c === '\n') {
      row.push(field)
      field = ''
      rows.push(row)
      row = []
    } else if (c !== '\r') {
      field += c
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows
}

function trimCell(value: string | undefined): string {
  return (value ?? '').trim()
}

function emptyToNull(value: string): string | null {
  return value === '' ? null : value
}

// DNI legado → número interno, sin ceros a la izquierda.
function numeroSocio(dniLegado: string): number | null {
  const n = Number(dniLegado.replace(/^0+/, '') || '0')
  return Number.isInteger(n) && n > 0 ? n : null
}

// P → Docente, D → Departamento, el resto (A, VECINO/VECINA u otros) → Vecino.
function nombreGrupo(cliente: string, curso: string): string {
  if (cliente === 'D') return 'Departamento'
  if (cliente === 'P') return 'Docente'
  if (curso === 'VECINO' || curso === 'VECINA') return 'Vecino'
  return 'Vecino'
}

async function idPorNombre(
  payload: Payload,
  collection: 'grupos' | 'departamentos',
  cache: Map<string, string>,
  nombre: string,
  crear: boolean,
): Promise<string | null> {
  const cached = cache.get(nombre)
  if (cached) return cached

  const existing = await payload.find({
    collection,
    where: { nombre: { equals: nombre } },
    limit: 1,
    overrideAccess: true,
  })

  if (existing.docs[0]) {
    const id = String(existing.docs[0].id)
    cache.set(nombre, id)
    return id
  }

  if (!crear) return null

  const created = await payload.create({
    collection,
    data: { nombre, activo: true },
    overrideAccess: true,
  })
  const id = String(created.id)
  cache.set(nombre, id)
  return id
}

const payload = await getPayload({ config })
const logLines: string[] = []

try {
  const text = await Bun.file(CSV_PATH).text()
  const rows = parseCsv(text)
  const header = rows[0] ?? []
  const idx = Object.fromEntries(header.map((name, i) => [name, i]))

  const gruposCache = new Map<string, string>()
  const deptosCache = new Map<string, string>()
  const vistos = new Set<number>()

  let creados = 0
  let omitidos = 0

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i]
    if (!r || (r.length === 1 && r[0] === '')) continue

    const linea = i + 1
    const dniLegado = trimCell(r[idx.DNI])
    const numero_socio_legado = numeroSocio(dniLegado)
    const nombre = trimCell(r[idx.Nome])
    const apellido = trimCell(r[idx.Apelidos])
    const cliente = trimCell(r[idx.Cliente])
    const curso = trimCell(r[idx.Curso])

    if (!numero_socio_legado || !nombre) {
      omitidos++
      logLines.push(`omitida linea ${linea}: falta DNI o Nome`)
      continue
    }

    if (vistos.has(numero_socio_legado)) {
      omitidos++
      logLines.push(`omitida linea ${linea}: DNI duplicado ${dniLegado}`)
      continue
    }
    vistos.add(numero_socio_legado)

    const grupoNombre = nombreGrupo(cliente, curso)
    const grupo = await idPorNombre(payload, 'grupos', gruposCache, grupoNombre, false)

    if (!grupo) {
      omitidos++
      logLines.push(`omitida linea ${linea}: no existe grupo ${grupoNombre}`)
      continue
    }

    const esDepto = cliente === 'D'
    let departamento: string | undefined

    if (esDepto) {
      const deptoId = await idPorNombre(payload, 'departamentos', deptosCache, nombre, true)
      if (!deptoId) {
        omitidos++
        logLines.push(`omitida linea ${linea}: no se pudo crear departamento ${nombre}`)
        continue
      }
      departamento = deptoId
    }

    try {
      await payload.create({
        collection: 'socios',
        overrideAccess: true,
        data: {
          numero_socio_legado,
          origen: 'legado',
          nombre,
          apellido: esDepto ? null : emptyToNull(apellido),
          grupo,
          notas: emptyToNull(trimCell(r[idx.Observacions])),
          activo: true,
          ...(esDepto ? { vinculo: 'departamento' as const, departamento } : {}),
        },
      })
      creados++
    } catch (error) {
      omitidos++
      const msg = error instanceof Error ? error.message : String(error)
      logLines.push(`omitida linea ${linea} DNI ${dniLegado}: ${msg}`)
    }
  }

  logLines.push(`resumen: creados ${creados}, omitidos ${omitidos}`)
  await Bun.write(LOG_PATH, logLines.join('\n') + '\n')
  console.log(`listo: creados ${creados}, omitidos ${omitidos}, log ${LOG_PATH}`)
} catch (error) {
  console.error(error)
  process.exit(1)
}

process.exit(0)
