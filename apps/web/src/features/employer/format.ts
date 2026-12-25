export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

export function formatPlace(...parts: (string | null)[]): string {
  return parts.filter(Boolean).join(', ')
}

const dayFormat = new Intl.DateTimeFormat('es-419', { dateStyle: 'long' })

export function formatDay(isoDate: string): string {
  return dayFormat.format(new Date(isoDate))
}
