import { describe, expect, it } from 'vitest'
import { describePlace, formatSalary } from '../../../src/features/candidate/format'

describe('formatSalary', () => {
  it.each([
    ['un rango', 1800, 2400, 'USD', 'USD\u00a01.800 a 2.400'],
    ['pesos', 900_000, 1_200_000, 'CLP', '$900.000 a 1.200.000'],
    ['solo el mínimo', 1200, null, 'USD', 'Desde USD\u00a01.200'],
    ['solo el máximo', null, 850_000, 'CLP', 'Hasta $850.000'],
    ['un sueldo fijo', 700_000, 700_000, 'CLP', '$700.000'],
    ['ninguno', null, null, null, 'Sueldo a convenir'],
  ])('%s', (_case, salaryMin, salaryMax, salaryCurrency, expected) => {
    expect(formatSalary({ salaryMin, salaryMax, salaryCurrency })).toBe(expected)
  })
})

describe('describePlace', () => {
  it.each([
    ['HYBRID', 'Rancagua', 'Híbrido en Rancagua'],
    ['REMOTE', 'Chile', 'Remoto en Chile'],
    ['REMOTE', 'Remoto (Latinoamérica)', 'Remoto (Latinoamérica)'],
    ['REMOTE', 'remoto', 'remoto'],
  ] as const)('%s en «%s»', (modality, location, expected) => {
    expect(describePlace({ modality, location })).toBe(expected)
  })
})
