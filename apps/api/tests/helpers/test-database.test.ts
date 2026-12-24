import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { prisma } from '../../src/lib/prisma'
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

describe('prisma de la app', () => {
  it('en los tests usa la base de test, aunque DATABASE_URL apunte a otra', async () => {
    const [row] = await prisma.$queryRaw<{ name: string }[]>`SELECT current_database() AS name`
    expect(row?.name).toMatch(/_test$/)
  })
})
