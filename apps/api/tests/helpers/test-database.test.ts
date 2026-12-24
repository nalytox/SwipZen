import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { assertTestDatabaseUrl, loadRootEnv, testDatabaseUrl } from './test-database'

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

  it('toma DATABASE_URL_TEST de un archivo .env', () => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), 'env-')), '.env')
    writeFileSync(file, 'DATABASE_URL_TEST=postgresql://u:p@localhost:5432/otra_test\n')
    delete process.env.DATABASE_URL_TEST
    loadRootEnv(file)
    expect(testDatabaseUrl()).toBe('postgresql://u:p@localhost:5432/otra_test')
  })
})

// Es lo que pasa con `npx vitest run apps/api/tests/...` desde la raíz: no se carga setup-env.ts.
describe('sin setup-env', () => {
  const original = process.env.DATABASE_URL
  afterEach(() => {
    process.env.DATABASE_URL = original
    vi.resetModules()
  })

  it.each([
    ['app.ts', () => import('./app')],
    ['db.ts', () => import('./db')],
  ])('%s se niega a cargar con la base de desarrollo', async (_file, load) => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/swipzen'
    vi.resetModules()
    await expect(load()).rejects.toThrow(/debe terminar en "_test"/)
  })
})
