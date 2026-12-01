/// <reference types="bun" />

// Importa Libros.csv → materiales (legado). Una vez, sobre DB limpia.
// Correr: bun --env-file=.env scripts/import-libros.ts
import 'dotenv/config'
import { getPayload, type Payload } from 'payload'
import config from '../src/payload.config'

const CSV_PATH = 'docs/Libros.csv'
const LOG_PATH = 'docs/migracion-libros.log'
const TEMA_SIN_CLASIFICAR = 'SIN CLASIFICAR'

// Biblio usa --OUTROS-- para "otro" en temas, idioma y soporte.
function nombreCatalogo(value: string): string {
  return value === '--OUTROS--' ? 'OTRO' : value
}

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

function flag01(value: string): boolean {
  return value === '1'
}

// Data_Rex viene como "2018-07-05 00:00:00"; Payload date usa YYYY-MM-DD.
function fechaAlta(value: string): string | null {
  if (value === '') return null
  const day = value.slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null
}

function anio(value: string): number | null {
  if (value === '') return null
  const n = Number(value)
  return Number.isInteger(n) ? n : null
}

async function getOrCreateNombre(
  payload: Payload,
  collection: 'temas' | 'idiomas' | 'soportes',
  cache: Map<string, string>,
  nombre: string,
): Promise<string> {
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

  const temasCache = new Map<string, string>()
  const idiomasCache = new Map<string, string>()
  const soportesCache = new Map<string, string>()
  const vistos = new Set<number>()

  const temaFallback = await getOrCreateNombre(payload, 'temas', temasCache, TEMA_SIN_CLASIFICAR)

  let creados = 0
  let omitidos = 0

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i]
    if (!r || (r.length === 1 && r[0] === '')) continue

    const linea = i + 1
    const numRex = trimCell(r[idx.Num_Rex])
    const titulo = trimCell(r[idx.Titulo])

    if (!numRex || !titulo) {
      omitidos++
      logLines.push(`omitida linea ${linea}: falta Num_Rex o Titulo`)
      continue
    }

    const numero_registro = Number(numRex)
    if (!Number.isInteger(numero_registro)) {
      omitidos++
      logLines.push(`omitida linea ${linea}: Num_Rex no numérico (${numRex})`)
      continue
    }

    if (vistos.has(numero_registro)) {
      omitidos++
      logLines.push(`omitida linea ${linea}: Num_Rex duplicado ${numero_registro}`)
      continue
    }
    vistos.add(numero_registro)

    // Celda partida por espacios; vacío → SIN CLASIFICAR.
    const temaIds: string[] = []
    const temaVistos = new Set<string>()
    for (const parte of trimCell(r[idx.Temas]).split(/\s+/)) {
      if (!parte) continue
      const nombre = nombreCatalogo(parte)
      if (temaVistos.has(nombre)) continue
      temaVistos.add(nombre)
      temaIds.push(await getOrCreateNombre(payload, 'temas', temasCache, nombre))
    }
    if (temaIds.length === 0) temaIds.push(temaFallback)

    const idiomaNombre = nombreCatalogo(trimCell(r[idx.Idioma]))
    const soporteNombre = nombreCatalogo(trimCell(r[idx.Soporte]))

    try {
      await payload.create({
        collection: 'materiales',
        overrideAccess: true,
        data: {
          numero_registro,
          origen: 'legado',
          fecha_alta: fechaAlta(trimCell(r[idx.Data_Rex])),
          signatura: trimCell(r[idx.Sinatura]),
          titulo,
          autor: emptyToNull(trimCell(r[idx.Autor])),
          autor2: emptyToNull(trimCell(r[idx.Autor2])),
          omr: emptyToNull(trimCell(r[idx.OMR])),
          editorial: emptyToNull(trimCell(r[idx.Editorial])),
          isbn: emptyToNull(trimCell(r[idx.ISBN])),
          coleccion: emptyToNull(trimCell(r[idx.Coleccion])),
          edicion: emptyToNull(trimCell(r[idx.Edicion])),
          lugar_impresion: emptyToNull(trimCell(r[idx.Lugar_Impr])),
          anio_impresion: anio(trimCell(r[idx.Ano_Impr])),
          temas: temaIds,
          idioma: await getOrCreateNombre(payload, 'idiomas', idiomasCache, idiomaNombre),
          soporte: await getOrCreateNombre(payload, 'soportes', soportesCache, soporteNombre),
          enlace: emptyToNull(trimCell(r[idx.Link])),
          notas: emptyToNull(trimCell(r[idx.Notas])),
          notas2: emptyToNull(trimCell(r[idx.Notas2])),
          no_prestable: flag01(trimCell(r[idx.No_Prestar])),
          dado_de_baja: flag01(trimCell(r[idx.Baixa])),
        },
      })
      creados++
    } catch (error) {
      omitidos++
      const msg = error instanceof Error ? error.message : String(error)
      logLines.push(`omitida linea ${linea} Num_Rex ${numero_registro}: ${msg}`)
    }

    if (creados > 0 && creados % 500 === 0) {
      console.log(`creados ${creados}`)
    }
  }

  logLines.push(`resumen: creados ${creados}, omitidos ${omitidos}`)
  await Bun.write(LOG_PATH, logLines.join('\n') + '\n')
  console.log(`listo: creados ${creados}, omitidos ${omitidos}, log ${LOG_PATH}`)
} finally {
  await payload.destroy()
}
