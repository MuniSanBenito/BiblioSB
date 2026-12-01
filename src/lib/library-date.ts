// Fecha civil de la biblioteca (San Benito), no la del servidor.
export function getLibraryDate(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Cordoba',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value

  if (!year || !month || !day) {
    throw new Error('No se pudo determinar la fecha de la biblioteca.')
  }

  return `${year}-${month}-${day}`
}

// Suma días calendario a YYYY-MM-DD sin usar la zona del servidor.
export function addDays(dateValue: string, days: number): string {
  const [year, month, day] = dateValue.slice(0, 10).split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
