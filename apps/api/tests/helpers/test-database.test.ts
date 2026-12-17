import { afterEach, describe, expect, it } from 'vitest'
import { assertTestDatabaseUrl, testDatabaseUrl } from './test-database'

describe('assertTestDatabaseUrl', () => {
  it('rechaza una base que no termina en _test', () => {
    expect(() => assertTestDatabaseUrl('postgresql://u:p@localhost:5432/swipzen')).toThrow(/_test/)
  })

  it('rechaza swipzen_testing', () => {
    expect(() => assertTestDatabaseUrl('postgresql://u:p@localhost:5432/swipzen_testing')).toThrow(
      /_test/,
    )
  })

  it('devuelve la URL de swipzen_test', () => {
    const url = 'postgresql://u:p@localhost:5432/swipzen_test'
    expect(assertTestDatabaseUrl(url)).toBe(url)
  })
})

describe('testDatabaseUrl', () => {
  const original = process.env.DATABASE_URL_TEST
  afterEach(() => {
    if (original === undefined) delete process.env.DATABASE_URL_TEST
    else process.env.DATABASE_URL_TEST = original
  })

  it('usa el valor por defecto si no hay variable', () => {
    delete process.env.DATABASE_URL_TEST
    expect(testDatabaseUrl()).toBe('postgresql://postgres:postgres@localhost:5432/swipzen_test')
  })

  it('lanza si la variable apunta a otra base', () => {
    process.env.DATABASE_URL_TEST = 'postgresql://u:p@localhost:5432/swipzen'
    expect(() => testDatabaseUrl()).toThrow(/_test/)
  })
})
