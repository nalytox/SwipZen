import { describe, expect, it } from 'vitest'
import { JobOfferInputSchema } from '../../src/employer'

const required = {
  title: 'Analista de datos',
  location: 'Rancagua',
  modality: 'HYBRID',
  contractType: 'Indefinido',
  category: 'Tecnología y datos',
  summary: 'Vas a ordenar los datos de ventas.',
  sectionExperience: 'Un año con SQL.',
  sectionProfile: 'Explicas lo técnico en simple.',
  sectionResponsibilities: 'Preparar los reportes de cada semana.',
}

function issuesOf(changes: object) {
  const { error } = JobOfferInputSchema.safeParse({ ...required, ...changes })
  return error?.issues.map(({ path, message }) => ({ path: path.join('.'), message })) ?? []
}

describe('JobOfferInputSchema', () => {
  it('acepta solo lo obligatorio y deja lo demás en null', () => {
    expect(JobOfferInputSchema.parse(required)).toEqual({
      ...required,
      companyName: null,
      salaryMin: null,
      salaryMax: null,
      salaryCurrency: null,
      sectionBenefits: null,
    })
  })

  it.each(Object.keys(required))('sin %s no es válida', (field) => {
    expect(issuesOf({ [field]: undefined })).toEqual([{ path: field, message: expect.any(String) }])
  })

  it.each([undefined, ''])('con la modalidad en %j pide elegir una', (modality) => {
    expect(issuesOf({ modality })).toEqual([{ path: 'modality', message: 'Elige una modalidad.' }])
  })

  it.each([undefined, '', 'Tecnología', 'tecnología y datos'])(
    'con la categoría en %j pide elegir una de la lista (D-025)',
    (category) => {
      expect(issuesOf({ category })).toEqual([
        { path: 'category', message: 'Elige una categoría de la lista.' },
      ])
    },
  )

  it.each([
    ['title', 120],
    ['companyName', 120],
    ['location', 120],
    ['contractType', 60],
    ['summary', 300],
    ['sectionExperience', 3000],
    ['sectionProfile', 3000],
    ['sectionResponsibilities', 3000],
    ['sectionBenefits', 3000],
  ])('%s admite hasta %i caracteres', (field, max) => {
    expect(issuesOf({ [field]: 'a'.repeat(max) })).toEqual([])
    expect(issuesOf({ [field]: 'a'.repeat(max + 1) })).toEqual([
      { path: field, message: `Usa hasta ${max} caracteres.` },
    ])
  })

  it.each([
    ['el mínimo menor que el máximo', { salaryMin: 900_000, salaryMax: 1_200_000 }],
    ['el mínimo igual al máximo', { salaryMin: 900_000, salaryMax: 900_000 }],
    ['solo el mínimo', { salaryMin: 900_000 }],
    ['solo el máximo', { salaryMax: 900_000 }],
  ])('acepta un sueldo en CLP con %s', (_case, salary) => {
    expect(issuesOf({ ...salary, salaryCurrency: 'CLP' })).toEqual([])
  })

  it.each([
    ['decimales', 900_000.5, 'Escribe un monto entero, sin decimales.'],
    ['un cero', 0, 'El sueldo tiene que ser mayor que cero.'],
    ['un monto que no cabe en INTEGER', 3_000_000_000, 'El sueldo es demasiado alto.'],
  ])('rechaza un sueldo con %s', (_case, salary, message) => {
    expect(issuesOf({ salaryMin: salary, salaryCurrency: 'CLP' })).toEqual([
      { path: 'salaryMin', message },
    ])
    expect(issuesOf({ salaryMax: salary, salaryCurrency: 'CLP' })).toEqual([
      { path: 'salaryMax', message },
    ])
  })

  it('rechaza un mínimo mayor que el máximo', () => {
    const salary = { salaryMin: 1_200_000, salaryMax: 900_000, salaryCurrency: 'CLP' }
    expect(issuesOf(salary)).toEqual([
      { path: 'salaryMax', message: 'El sueldo máximo no puede ser menor que el mínimo.' },
    ])
  })

  it.each([
    ['el mínimo', { salaryMin: 900_000 }],
    ['el máximo', { salaryMax: 900_000 }],
  ])('con solo %s pide la moneda', (_case, salary) => {
    expect(issuesOf(salary)).toEqual([
      { path: 'salaryCurrency', message: 'Indica la moneda del sueldo.' },
    ])
  })

  it('la moneda es un código de tres letras y queda en mayúsculas', () => {
    const salary = { salaryMin: 900_000 }
    expect(
      JobOfferInputSchema.parse({ ...required, ...salary, salaryCurrency: ' clp ' }).salaryCurrency,
    ).toBe('CLP')
    expect(issuesOf({ ...salary, salaryCurrency: 'pesos' })).toEqual([
      { path: 'salaryCurrency', message: 'Usa el código de tres letras, por ejemplo CLP.' },
    ])
  })
})
