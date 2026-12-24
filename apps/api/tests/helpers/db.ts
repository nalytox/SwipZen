import { env } from '../../src/config/env'
import { createPrismaClient } from '../../src/lib/prisma'
import { assertTestDatabaseUrl, testDatabaseUrl } from './test-database'

// Sin setup-env, el prisma de la app usaría la base de desarrollo del .env (D-019).
assertTestDatabaseUrl(env.databaseUrl)

export const testPrisma = createPrismaClient(testDatabaseUrl())

export async function resetDb(): Promise<void> {
  const tables = await testPrisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
  if (tables.length === 0) return
  const list = tables.map((t) => `"${t.tablename}"`).join(', ')
  await testPrisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} CASCADE`)
}
