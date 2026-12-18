import { createPrismaClient } from '../../src/lib/prisma'
import { testDatabaseUrl } from './test-database'

export const testPrisma = createPrismaClient(testDatabaseUrl())

export async function resetDb(): Promise<void> {
  const tables = await testPrisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
  if (tables.length === 0) return
  const list = tables.map((t) => `"${t.tablename}"`).join(', ')
  await testPrisma.$executeRawUnsafe(`TRUNCATE TABLE ${list} CASCADE`)
}
