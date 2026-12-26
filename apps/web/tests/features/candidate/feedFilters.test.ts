import { describe, expect, it } from 'vitest'
import type { LocationQuery } from 'vue-router'
import {
  countActive,
  modalityPhrase,
  NO_FILTERS,
  parseSalary,
  readFilters,
  toFeedFilters,
  writeFilters,
  type DeckFilters,
} from '../../../src/features/candidate/deck/feedFilters'

const ALL: DeckFilters = {
  modalities: ['HYBRID', 'REMOTE'],
  category: 'Salud',
  salaryFrom: 1_000_000,
  currency: 'USD',
  withSalary: true,
  published: '3-dias',
  distance: { km: 25, comunaCode: '06101' },
  workSchedule: 'Por turnos',
  contractType: 'Plazo fijo',
  experienceLevel: '1 a 3 años',
  educationLevel: 'Técnicos',
  language: 'Inglés',
  inclusive: true,
  hideCurrentEmployer: true,
}

const QUERY = {
  modalidad: ['hibrido', 'remoto'],
  area: 'Salud',
  sueldo: '1000000',
  moneda: 'USD',
  'con-sueldo': '1',
  publicada: '3-dias',
  distancia: '25',
  comuna: '06101',
  jornada: 'Por turnos',
  contrato: 'Plazo fijo',
  experiencia: '1 a 3 años',
  estudios: 'Técnicos',
  idioma: 'Inglés',
  inclusion: '1',
  'ocultar-mi-empresa': '1',
}

describe('filtros en la URL', () => {
  it('se escriben y se vuelven a leer', () => {
    expect(writeFilters(ALL)).toEqual(QUERY)
    expect(readFilters(QUERY)).toEqual(ALL)
  })

  it('sin filtros la URL queda limpia', () => {
    expect(writeFilters(NO_FILTERS)).toEqual({})
    expect(readFilters({})).toEqual(NO_FILTERS)
  })

  it('una sola modalidad llega como texto, y el orden y los repetidos no importan', () => {
    expect(readFilters({ modalidad: 'remoto' }).modalities).toEqual(['REMOTE'])
    expect(readFilters({ modalidad: ['remoto', 'hibrido', 'remoto'] }).modalities).toEqual([
      'HYBRID',
      'REMOTE',
    ])
  })

  it.each<LocationQuery>([
    { modalidad: ['luna', null] },
    { area: 'Astrología' },
    { area: ['Salud', 'Educación'] },
    { sueldo: '-5' },
    { sueldo: '0' },
    { sueldo: '1e6' },
    { sueldo: '1000000001' },
    { moneda: 'EUR' },
    { 'con-sueldo': 'si' },
    { publicada: 'siempre' },
    { publicada: null },
    { distancia: '25' },
    { distancia: '25', comuna: '99999' },
    { distancia: '25', comuna: ['06101', '13101'] },
    { distancia: '30', comuna: '06101' },
    { distancia: ['5', '10'], comuna: '06101' },
    { comuna: '06101' },
    { jornada: 'Nocturna' },
    { contrato: 'Eterno' },
    { experiencia: '' },
    { estudios: 'Doctorado' },
    { idioma: 'Latín' },
    { idioma: 'NONE' },
    { inclusion: 'true' },
    { 'ocultar-mi-empresa': ['1', '1'] },
  ])('ignora lo que no se entiende: %j', (query) => {
    expect(readFilters(query)).toEqual(NO_FILTERS)
  })
})

it('«No piden» otro idioma se escribe con palabras', () => {
  const filters: DeckFilters = { ...NO_FILTERS, language: 'NONE' }
  expect(writeFilters(filters)).toEqual({ idioma: 'no-piden' })
  expect(readFilters({ idioma: 'no-piden' })).toEqual(filters)
  expect(toFeedFilters(filters)).toEqual({ language: 'NONE' })
})

describe('filtros para la API', () => {
  const now = new Date(2026, 11, 25, 18, 30)

  it('manda solo lo que está en uso', () => {
    expect(toFeedFilters(NO_FILTERS, now)).toEqual({})
    expect(toFeedFilters(ALL, now)).toEqual({
      modality: ['HYBRID', 'REMOTE'],
      category: 'Salud',
      salaryFrom: 1_000_000,
      salaryCurrency: 'USD',
      withSalary: true,
      publishedAfter: new Date(2026, 11, 22).toISOString(),
      distanceKm: 25,
      comunaCode: '06101',
      workSchedule: 'Por turnos',
      contractType: 'Plazo fijo',
      experienceLevel: '1 a 3 años',
      educationLevel: 'Técnicos',
      language: 'Inglés',
      inclusive: true,
      hideCurrentEmployer: true,
    })
  })

  it('con solo remoto la distancia sigue en la URL, pero no se manda ni se cuenta', () => {
    const filters: DeckFilters = {
      ...NO_FILTERS,
      modalities: ['REMOTE'],
      distance: { km: 10, comunaCode: '06101' },
    }
    expect(writeFilters(filters)).toEqual({
      modalidad: ['remoto'],
      distancia: '10',
      comuna: '06101',
    })
    expect(toFeedFilters(filters)).toEqual({ modality: ['REMOTE'] })
    expect(countActive(filters)).toBe(1)
  })

  it('la moneda sola y las tres modalidades no filtran', () => {
    const filters: DeckFilters = {
      ...NO_FILTERS,
      currency: 'USD',
      modalities: ['ONSITE', 'HYBRID', 'REMOTE'],
    }
    expect(toFeedFilters(filters, now)).toEqual({})
    expect(countActive(filters)).toBe(0)
  })

  it.each([
    ['ayer', new Date(2026, 11, 24)],
    ['3-dias', new Date(2026, 11, 22)],
    ['semana', new Date(2026, 11, 18)],
  ] as const)('«%s» parte a la medianoche local', (published, start) => {
    expect(toFeedFilters({ ...NO_FILTERS, published }, now).publishedAfter).toBe(
      start.toISOString(),
    )
  })
})

it('cada filtro cuenta uno, y sueldo con moneda o distancia con comuna también', () => {
  expect(countActive(NO_FILTERS)).toBe(0)
  expect(countActive({ ...NO_FILTERS, salaryFrom: 5, currency: 'USD' })).toBe(1)
  expect(countActive(ALL)).toBe(13)
})

it.each([
  [[], 'Cualquier modalidad'],
  [['HYBRID'], 'Solo híbrido'],
  [['HYBRID', 'REMOTE'], 'Híbrido o remoto'],
  [['ONSITE', 'REMOTE'], 'Presencial o remoto'],
  [['ONSITE', 'HYBRID', 'REMOTE'], 'Cualquier modalidad'],
] as const)('%j se lee «%s»', (modalities, phrase) => {
  expect(modalityPhrase([...modalities])).toBe(phrase)
})

describe('sueldo escrito', () => {
  it.each([
    ['', null],
    ['  ', null],
    ['850000', 850_000],
    [' 1.200.000 ', 1_200_000],
  ])('«%s» se acepta', (text, value) => {
    expect(parseSalary(text)).toEqual({ value })
  })

  it.each([
    ['1.5', 'Escribe el sueldo solo con números.'],
    ['1.20.000', 'Escribe el sueldo solo con números.'],
    ['mucho', 'Escribe el sueldo solo con números.'],
    ['0', 'El sueldo tiene que ser mayor que cero.'],
    ['9.000.000.000', 'El sueldo es demasiado alto.'],
  ])('«%s» muestra «%s»', (text, error) => {
    expect(parseSalary(text)).toEqual({ error })
  })
})
