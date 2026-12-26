import { describe, expect, it } from 'vitest'
import {
  FeedCountSchema,
  FeedFiltersSchema,
  FeedQuerySchema,
  SwipeInputSchema,
} from '../../src/candidate'

function issues(query: object) {
  return FeedFiltersSchema.safeParse(query).error?.issues.map((issue) => issue.path.join('.'))
}

describe('FeedFiltersSchema', () => {
  it('sin filtros queda vacío', () => {
    expect(FeedFiltersSchema.parse({})).toEqual({})
  })

  it('convierte los textos de la query', () => {
    expect(
      FeedFiltersSchema.parse({
        modality: ['HYBRID', 'REMOTE'],
        category: 'Salud',
        salaryFrom: '900000',
        salaryCurrency: 'clp',
        withSalary: 'true',
        publishedAfter: '2026-01-15T03:00:00.000Z',
      }),
    ).toEqual({
      modality: ['HYBRID', 'REMOTE'],
      category: 'Salud',
      salaryFrom: 900_000,
      salaryCurrency: 'CLP',
      withSalary: true,
      publishedAfter: '2026-01-15T03:00:00.000Z',
    })
  })

  it('una sola modalidad también queda en lista', () => {
    expect(FeedFiltersSchema.parse({ modality: 'REMOTE' })).toEqual({ modality: ['REMOTE'] })
  })

  it('withSalary en false no es lo mismo que en true', () => {
    expect(FeedFiltersSchema.parse({ withSalary: 'false' })).toEqual({ withSalary: false })
  })

  it('la moneda puede venir sola, pero el sueldo exige moneda', () => {
    expect(issues({ salaryCurrency: 'CLP' })).toBeUndefined()
    expect(issues({ salaryFrom: '900000' })).toEqual(['salaryCurrency'])
  })

  it('convierte los filtros de la oferta', () => {
    expect(
      FeedFiltersSchema.parse({
        distanceKm: '25',
        comunaCode: '06101',
        workSchedule: 'Parcial',
        contractType: 'Por obra o faena',
        experienceLevel: 'Sin experiencia',
        educationLevel: 'Técnicos',
        language: 'NONE',
        inclusive: 'true',
        hideCurrentEmployer: 'false',
      }),
    ).toEqual({
      distanceKm: 25,
      comunaCode: '06101',
      workSchedule: 'Parcial',
      contractType: 'Por obra o faena',
      experienceLevel: 'Sin experiencia',
      educationLevel: 'Técnicos',
      language: 'NONE',
      inclusive: true,
      hideCurrentEmployer: false,
    })
  })

  it('la comuna puede venir sola, pero la distancia exige comuna', () => {
    expect(issues({ comunaCode: '06101' })).toBeUndefined()
    expect(issues({ distanceKm: '25' })).toEqual(['comunaCode'])
  })

  it.each([
    ['distanceKm', '30'],
    ['distanceKm', '25.0'],
    ['comunaCode', '99999'],
    ['workSchedule', 'Nocturna'],
    ['contractType', 'Temporal'],
    ['experienceLevel', 'Mucha'],
    ['educationLevel', 'Doctorado'],
    ['language', 'Klingon'],
    ['inclusive', '1'],
    ['hideCurrentEmployer', ''],
  ])('rechaza %s=%s', (field, value) => {
    expect(issues({ comunaCode: '06101', [field]: value })).toEqual([field])
  })

  it('salaryFrom va de 1 a 1.000.000.000', () => {
    const salary = (salaryFrom: string) => issues({ salaryFrom, salaryCurrency: 'CLP' })
    expect(salary('1')).toBeUndefined()
    expect(salary('1000000000')).toBeUndefined()
    expect(salary('0')).toEqual(['salaryFrom'])
    expect(salary('1000000001')).toEqual(['salaryFrom'])
  })

  it.each([
    ['modality', 'MARS'],
    ['modality', ''],
    ['modality', ['REMOTE', 'MARS']],
    ['category', 'Tecnología'],
    ['category', ['Salud', 'Educación']],
    ['salaryFrom', '900.000'],
    ['salaryFrom', '-1'],
    ['salaryFrom', '1e6'],
    ['salaryFrom', ''],
    ['salaryCurrency', 'pesos'],
    ['withSalary', '1'],
    ['withSalary', ''],
    ['publishedAfter', '2026-01-15'],
    ['publishedAfter', 'ayer'],
    ['publishedAfter', '0000-01-01T00:00:00.000Z'],
  ])('rechaza %s = %j', (field, value) => {
    const path = issues({ salaryCurrency: 'CLP', [field]: value })?.[0]
    expect(path?.split('.')[0]).toBe(field)
  })
})

describe('FeedQuerySchema', () => {
  it('suma el cursor y conserva las reglas de los filtros', () => {
    expect(FeedQuerySchema.parse({ cursor: 'abc', modality: 'REMOTE' })).toEqual({
      cursor: 'abc',
      modality: ['REMOTE'],
    })
    expect(FeedQuerySchema.safeParse({ cursor: ['a', 'b'] }).success).toBe(false)
    expect(FeedQuerySchema.safeParse({ salaryFrom: '900000' }).success).toBe(false)
  })
})

describe('SwipeInputSchema', () => {
  it('solo acepta LEFT o RIGHT', () => {
    expect(SwipeInputSchema.parse({ direction: 'LEFT' })).toEqual({ direction: 'LEFT' })
    expect(SwipeInputSchema.parse({ direction: 'RIGHT' })).toEqual({ direction: 'RIGHT' })
    expect(SwipeInputSchema.safeParse({ direction: 'UP' }).success).toBe(false)
    expect(SwipeInputSchema.safeParse({}).success).toBe(false)
  })
})

describe('FeedCountSchema', () => {
  it('es un entero desde cero', () => {
    expect(FeedCountSchema.safeParse({ count: 0 }).success).toBe(true)
    expect(FeedCountSchema.safeParse({ count: -1 }).success).toBe(false)
  })
})
