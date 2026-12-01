/// <reference types="bun" />

// Importa Prestamos.csv → préstamos. Una vez, sobre DB limpia.
// Correr: bun --env-file=.env scripts/import-prestamos.ts
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const CSV_PATH = 'docs/Prestamos.csv'
const LOG_PATH = 'docs/migracion-prestamos.log'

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

function numeroSocio(dniLegado: string): number | null {
  const n = Number(dniLegado.replace(/^0+/, '') || '0')
  return Number.isInteger(n) && n > 0 ? n : null
}

function fechaIso(value: string): string | null {
  if (value === '') return null
  const day = value.slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null
}

const payload = await getPayload({ config })
const logLines: string[] = []

try {
  const text = await Bun.file(CSV_PATH).text()
  const rows = parseCsv(text)
  const header = rows[0] ?? []
  const idx = Object.fromEntries(header.map((name, i) => [name, i]))

  const materiales = await payload.find({
    collection: 'materiales',
    depth: 0,
    limit: 20000,
    pagination: false,
    overrideAccess: true,
    select: { numero_registro: true },
  })
  const socios = await payload.find({
    collection: 'socios',
    depth: 0,
    limit: 5000,
    pagination: false,
    overrideAccess: true,
    select: { numero_socio_legado: true },
  })

  const materialPorRegistro = new Map<number, string>()
  for (const doc of materiales.docs) {
    if (typeof doc.numero_registro === 'number') {
      materialPorRegistro.set(doc.numero_registro, String(doc.id))
    }
  }

  const socioPorNumero = new Map<number, string>()
  for (const doc of socios.docs) {
    if (typeof doc.numero_socio_legado === 'number') {
      socioPorNumero.set(doc.numero_socio_legado, String(doc.id))
    }
  }

  const abiertosPorMaterial = new Set<string>()
  let creados = 0
  let omitidos = 0

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i]
    if (!r || (r.length === 1 && r[0] === '')) continue

    const linea = i + 1
    const numRex = Number(trimCell(r[idx.Num_Rex]))
    const nSocio = numeroSocio(trimCell(r[idx.DNI]))
    const fecha_prestamo = fechaIso(trimCell(r[idx.Data_Inic]))
    const fecha_vencimiento = fechaIso(trimCell(r[idx.Data_Fin]))
    const devolto = trimCell(r[idx.Devolto])
    const abierto = devolto === '0'

    if (!Number.isInteger(numRex) || !nSocio || !fecha_prestamo || !fecha_vencimiento) {
      omitidos++
      logLines.push(`omitida linea ${linea}: Num_Rex, DNI o fechas inválidos`)
      continue
    }

    if (devolto !== '0' && devolto !== '1') {
      omitidos++
      logLines.push(`omitida linea ${linea}: Devolto desconocido (${devolto})`)
      continue
    }

    const material = materialPorRegistro.get(numRex)
    const socio = socioPorNumero.get(nSocio)

    if (!material) {
      omitidos++
      logLines.push(`omitida linea ${linea}: material Num_Rex ${numRex} inexistente`)
      continue
    }

    if (!socio) {
      omitidos++
      logLines.push(`omitida linea ${linea}: socio DNI legado ${nSocio} inexistente`)
      continue
    }

    if (abierto && abiertosPorMaterial.has(material)) {
      omitidos++
      logLines.push(`omitida linea ${linea}: material ${numRex} ya tiene préstamo abierto`)
      continue
    }

    try {
      await payload.create({
        collection: 'prestamos',
        overrideAccess: true,
        context: { migracion: true },
        data: {
          material,
          socio,
          fecha_prestamo,
          fecha_vencimiento,
          estado: abierto ? 'prestado' : 'devuelto',
          fecha_devolucion: null,
          renovaciones: 0,
          notas: emptyToNull(trimCell(r[idx.Observacions])),
        },
      })
      if (abierto) abiertosPorMaterial.add(material)
      creados++
    } catch (error) {
      omitidos++
      const msg = error instanceof Error ? error.message : String(error)
      logLines.push(`omitida linea ${linea} Num_Rex ${numRex}: ${msg}`)
    }

    if (creados > 0 && creados % 500 === 0) {
      console.log(`creados ${creados}`)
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
