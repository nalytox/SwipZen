import {
  FeedFiltersSchema,
  type DistanceKm,
  type FeedFilters,
  type LanguageFilter,
} from '@swipzen/shared/candidate'
import {
  ContractTypeSchema,
  EducationLevelSchema,
  ExperienceLevelSchema,
  JobCategorySchema,
  LanguageSchema,
  MODALITIES,
  WorkScheduleSchema,
  type ContractType,
  type EducationLevel,
  type ExperienceLevel,
  type JobCategory,
  type Modality,
  type WorkSchedule,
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
  distance: { km: DistanceKm; comunaCode: string } | null
  workSchedule: WorkSchedule | null
  contractType: ContractType | null
  experienceLevel: ExperienceLevel | null
  educationLevel: EducationLevel | null
  language: LanguageFilter | null
  inclusive: boolean
  hideCurrentEmployer: boolean
}

export const NO_FILTERS: Readonly<DeckFilters> = {
  modalities: [],
  category: null,
  salaryFrom: null,
  currency: 'CLP',
  withSalary: false,
  published: null,
  distance: null,
  workSchedule: null,
  contractType: null,
  experienceLevel: null,
  educationLevel: null,
  language: null,
  inclusive: false,
  hideCurrentEmployer: false,
}

const MODALITY_IN_URL: Record<Modality, string> = {
  ONSITE: 'presencial',
  HYBRID: 'hibrido',
  REMOTE: 'remoto',
}

const NO_LANGUAGE_IN_URL = 'no-piden'

const { salaryFrom: salarySchema, distanceKm, comunaCode } = FeedFiltersSchema.shape

function readDistance(query: LocationQuery): DeckFilters['distance'] {
  const km = distanceKm.safeParse(query.distancia).data
  const comuna = comunaCode.safeParse(query.comuna).data
  return km && comuna ? { km, comunaCode: comuna } : null
}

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
    distance: readDistance(query),
    workSchedule: WorkScheduleSchema.safeParse(query.jornada).data ?? null,
    contractType: ContractTypeSchema.safeParse(query.contrato).data ?? null,
    experienceLevel: ExperienceLevelSchema.safeParse(query.experiencia).data ?? null,
    educationLevel: EducationLevelSchema.safeParse(query.estudios).data ?? null,
    language:
      query.idioma === NO_LANGUAGE_IN_URL
        ? 'NONE'
        : (LanguageSchema.safeParse(query.idioma).data ?? null),
    inclusive: query.inclusion === '1',
    hideCurrentEmployer: query['ocultar-mi-empresa'] === '1',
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
  if (filters.distance) {
    query.distancia = String(filters.distance.km)
    query.comuna = filters.distance.comunaCode
  }
  if (filters.workSchedule) query.jornada = filters.workSchedule
  if (filters.contractType) query.contrato = filters.contractType
  if (filters.experienceLevel) query.experiencia = filters.experienceLevel
  if (filters.educationLevel) query.estudios = filters.educationLevel
  if (filters.language) {
    query.idioma = filters.language === 'NONE' ? NO_LANGUAGE_IN_URL : filters.language
  }
  if (filters.inclusive) query.inclusion = '1'
  if (filters.hideCurrentEmployer) query['ocultar-mi-empresa'] = '1'
  return query
}

// With the three chosen, every offer passes.
function restrictsModality({ modalities }: DeckFilters): boolean {
  return modalities.length > 0 && modalities.length < MODALITIES.length
}

export function isOnlyRemote({ modalities }: DeckFilters): boolean {
  return modalities.length === 1 && modalities[0] === 'REMOTE'
}

// A remote offer passes at any distance. The one chosen stays, for when another modality is added.
function distanceInUse(filters: DeckFilters): DeckFilters['distance'] {
  return isOnlyRemote(filters) ? null : filters.distance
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
  const distance = distanceInUse(filters)
  if (distance) {
    result.distanceKm = distance.km
    result.comunaCode = distance.comunaCode
  }
  if (filters.workSchedule) result.workSchedule = filters.workSchedule
  if (filters.contractType) result.contractType = filters.contractType
  if (filters.experienceLevel) result.experienceLevel = filters.experienceLevel
  if (filters.educationLevel) result.educationLevel = filters.educationLevel
  if (filters.language) result.language = filters.language
  if (filters.inclusive) result.inclusive = true
  if (filters.hideCurrentEmployer) result.hideCurrentEmployer = true
  return result
}

export function countActive(filters: DeckFilters): number {
  return [
    restrictsModality(filters),
    filters.category,
    filters.salaryFrom,
    filters.withSalary,
    filters.published,
    distanceInUse(filters),
    filters.workSchedule,
    filters.contractType,
    filters.experienceLevel,
    filters.educationLevel,
    filters.language,
    filters.inclusive,
    filters.hideCurrentEmployer,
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
