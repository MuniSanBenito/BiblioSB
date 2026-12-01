/// <reference types="bun" />

// Cruza Prestado de Libros.csv con abiertos de Prestamos.csv. No escribe en DB.
// Correr: bun scripts/log-inconsistencias-prestado.ts
const LIBROS_PATH = 'docs/Libros.csv'
const PRESTAMOS_PATH = 'docs/Prestamos.csv'
const LOG_PATH = 'docs/migracion-inconsistencias-prestado.log'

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

function indexHeader(rows: string[][]): Record<string, number> {
  return Object.fromEntries((rows[0] ?? []).map((name, i) => [name, i]))
}

const libros = parseCsv(await Bun.file(LIBROS_PATH).text())
const prestamos = parseCsv(await Bun.file(PRESTAMOS_PATH).text())
const idxLibro = indexHeader(libros)
const idxPrestamo = indexHeader(prestamos)

const prestadoFlag = new Map<number, boolean>()
const tituloPorRex = new Map<number, string>()

for (const r of libros.slice(1)) {
  if (!r || (r.length === 1 && r[0] === '')) continue
  const numRex = Number(trimCell(r[idxLibro.Num_Rex]))
  if (!Number.isInteger(numRex)) continue
  prestadoFlag.set(numRex, trimCell(r[idxLibro.Prestado]) === '1')
  tituloPorRex.set(numRex, trimCell(r[idxLibro.Titulo]))
}

const abiertos = new Set<number>()
for (const r of prestamos.slice(1)) {
  if (!r || (r.length === 1 && r[0] === '')) continue
  if (trimCell(r[idxPrestamo.Devolto]) !== '0') continue
  const numRex = Number(trimCell(r[idxPrestamo.Num_Rex]))
  if (Number.isInteger(numRex)) abiertos.add(numRex)
}

const flagSinAbierto: number[] = []
const abiertoSinFlag: number[] = []

for (const [numRex, flag] of prestadoFlag) {
  if (flag && !abiertos.has(numRex)) flagSinAbierto.push(numRex)
}

for (const numRex of abiertos) {
  if (prestadoFlag.get(numRex) !== true) abiertoSinFlag.push(numRex)
}

flagSinAbierto.sort((a, b) => a - b)
abiertoSinFlag.sort((a, b) => a - b)

const lines: string[] = []
lines.push('Prestado=1 en Libros sin fila abierta en Prestamos (queda en sala; manda el préstamo).')
lines.push(`cantidad: ${flagSinAbierto.length}`)
for (const numRex of flagSinAbierto) {
  lines.push(`Num_Rex ${numRex} ${tituloPorRex.get(numRex) ?? ''}`)
}

lines.push('')
lines.push('Fila abierta en Prestamos con Prestado=0 o sin libro (manda el préstamo).')
lines.push(`cantidad: ${abiertoSinFlag.length}`)
for (const numRex of abiertoSinFlag) {
  const enLibros = prestadoFlag.has(numRex) ? 'Prestado=0' : 'sin fila en Libros'
  lines.push(`Num_Rex ${numRex} ${enLibros} ${tituloPorRex.get(numRex) ?? ''}`)
}

lines.push('')
lines.push(
  `resumen: flag_sin_abierto ${flagSinAbierto.length}, abierto_sin_flag ${abiertoSinFlag.length}`,
)

await Bun.write(LOG_PATH, lines.join('\n') + '\n')
console.log(
  `listo: flag_sin_abierto ${flagSinAbierto.length}, abierto_sin_flag ${abiertoSinFlag.length}, log ${LOG_PATH}`,
)
