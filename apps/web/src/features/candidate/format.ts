import type { JobOfferCard, Modality } from '@swipzen/shared/common'

const LOCALE = 'es-419'

export const MODALITY_LABELS: Record<Modality, string> = {
  ONSITE: 'Presencial',
  HYBRID: 'Híbrido',
  REMOTE: 'Remoto',
}

export function formatSalary({
  salaryMin,
  salaryMax,
  salaryCurrency,
}: Pick<JobOfferCard, 'salaryMin' | 'salaryMax' | 'salaryCurrency'>): string {
  if (!salaryCurrency || (salaryMin === null && salaryMax === null)) return 'Sueldo a convenir'
  const money = new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: salaryCurrency,
    maximumFractionDigits: 0,
  })
  if (salaryMin !== null && salaryMax !== null) {
    return `${money.format(salaryMin)} – ${money.format(salaryMax)}`
  }
  if (salaryMin !== null) return `Desde ${money.format(salaryMin)}`
  return `Hasta ${money.format(salaryMax ?? 0)}`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

export function formatDate(datetime: string): string {
  return new Date(datetime).toLocaleDateString(LOCALE, { dateStyle: 'long' })
}

// A date without time is parsed as UTC: in the local zone it could fall in the previous month.
function formatMonth(date: string): string {
  return new Date(date).toLocaleDateString(LOCALE, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatPeriod(startDate: string, endDate: string | null): string {
  return `${formatMonth(startDate)} – ${endDate ? formatMonth(endDate) : 'actualidad'}`
}
