import dotenv from 'dotenv'
import path from 'node:path'

const DEFAULT_TEST_URL = 'postgresql://postgres:postgres@localhost:5432/swipzen_test'

// Los tests borran todo el schema: solo se permite una base cuyo nombre termine en _test.
export function assertTestDatabaseUrl(url: string): string {
  const name = new URL(url).pathname.replace(/^\//, '')
  if (!name.endsWith('_test')) {
    throw new Error(`La base de tests debe terminar en "_test" (recibida: "${name}")`)
  }
  return url
}

export function testDatabaseUrl(): string {
  return assertTestDatabaseUrl(process.env.DATABASE_URL_TEST ?? DEFAULT_TEST_URL)
}

// Lo usan el globalSetup y los workers: ambos deben resolver la misma base desde el .env de la raíz.
export function loadRootEnv(file = path.resolve(import.meta.dirname, '../../../../.env')): void {
  dotenv.config({ path: file, quiet: true })
}

loadRootEnv()
