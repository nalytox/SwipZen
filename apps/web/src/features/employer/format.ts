export function formatPlace(...parts: (string | null)[]): string {
  return parts.filter(Boolean).join(', ')
}

const dayFormat = new Intl.DateTimeFormat('es-419', { dateStyle: 'long' })

export function formatDay(isoDate: string): string {
  return dayFormat.format(new Date(isoDate))
}
