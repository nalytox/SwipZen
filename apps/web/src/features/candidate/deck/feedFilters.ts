import { FeedFiltersSchema, type FeedFilters } from '@swipzen/shared/candidate'
import {
  JobCategorySchema,
  MODALITIES,
  type JobCategory,
  type Modality,
} from '@swipzen/shared/common'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import { MODALITY_LABELS } from '../format'

export const CURRENCIES = ['CLP', 'USD'] as const
export type Currency = (typeof CURRENCIES)[number]

const DAYS_AGO = { ayer: 1, '3-dias': 3, semana: 7 }
export type Published = keyof typeof DAYS_AGO

export interface DeckFilters {
  modalities: Modality[]
  category: JobCategory | null
  salaryFrom: number | null
  currency: Currency
  withSalary: boolean
  published: Published | null
}

export const NO_FILTERS: Readonly<DeckFilters> = {
  modalities: [],
  category: null,
  salaryFrom: null,
  currency: 'CLP',
  withSalary: false,
  published: null,
}

const MODALITY_IN_URL: Record<Modality, string> = {
  ONSITE: 'presencial',
  HYBRID: 'hibrido',
  REMOTE: 'remoto',
}

const salarySchema = FeedFiltersSchema.shape.salaryFrom

export function readFilters(query: LocationQuery): DeckFilters {
  const modalities = [query.modalidad].flat()
  const published = query.publicada
  return {
    modalities: MODALITIES.filter((modality) => modalities.includes(MODALITY_IN_URL[modality])),
    category: JobCategorySchema.safeParse(query.area).data ?? null,
    salaryFrom: salarySchema.safeParse(query.sueldo).data ?? null,
    currency: CURRENCIES.find((currency) => currency === query.moneda) ?? NO_FILTERS.currency,
    withSalary: query['con-sueldo'] === '1',
    published:
      typeof published === 'string' && Object.hasOwn(DAYS_AGO, published)
        ? (published as Published)
        : null,
  }
}

export function writeFilters(filters: DeckFilters): LocationQueryRaw {
  const query: LocationQueryRaw = {}
  if (filters.modalities.length > 0) {
    query.modalidad = filters.modalities.map((modality) => MODALITY_IN_URL[modality])
  }
  if (filters.category) query.area = filters.category
  if (filters.salaryFrom !== null) query.sueldo = String(filters.salaryFrom)
  if (filters.currency !== NO_FILTERS.currency) query.moneda = filters.currency
  if (filters.withSalary) query['con-sueldo'] = '1'
  if (filters.published) query.publicada = filters.published
  return query
}

// With the three chosen, every offer passes.
function restrictsModality({ modalities }: DeckFilters): boolean {
  return modalities.length > 0 && modalities.length < MODALITIES.length
}

export function toFeedFilters(filters: DeckFilters, now = new Date()): FeedFilters {
  const result: FeedFilters = {}
  if (restrictsModality(filters)) result.modality = filters.modalities
  if (filters.category) result.category = filters.category
  if (filters.salaryFrom !== null) {
    result.salaryFrom = filters.salaryFrom
    result.salaryCurrency = filters.currency
  }
  if (filters.withSalary) result.withSalary = true
  if (filters.published) {
    const day = now.getDate() - DAYS_AGO[filters.published]
    result.publishedAfter = new Date(now.getFullYear(), now.getMonth(), day).toISOString()
  }
  return result
}

export function countActive(filters: DeckFilters): number {
  return [
    restrictsModality(filters),
    filters.category,
    filters.salaryFrom,
    filters.withSalary,
    filters.published,
  ].filter(Boolean).length
}

export function modalityPhrase(modalities: Modality[]): string {
  const names = modalities.map((modality) => MODALITY_LABELS[modality])
  const [first, second] = names
  if (!first || names.length === MODALITIES.length) return 'Cualquier modalidad'
  return second ? `${first} o ${second.toLowerCase()}` : `Solo ${first.toLowerCase()}`
}

export type ParsedSalary = { value: number | null } | { error: string }

export function parseSalary(text: string): ParsedSalary {
  const typed = text.trim()
  if (!typed) return { value: null }
  const digits = /^\d{1,3}(\.\d{3})+$/.test(typed) ? typed.replaceAll('.', '') : typed
  const parsed = salarySchema.safeParse(digits)
  if (parsed.success) return { value: parsed.data ?? null }
  return { error: parsed.error.issues[0]!.message }
}
