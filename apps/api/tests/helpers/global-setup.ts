import { execFileSync } from 'node:child_process'
import path from 'node:path'
import pg from 'pg'
import { testDatabaseUrl } from './test-database'

export default async function setup() {
  const url = testDatabaseUrl()

  const client = new pg.Client({ connectionString: url })
  await client.connect()
  try {
    await client.query('DROP SCHEMA IF EXISTS public CASCADE')
    await client.query('CREATE SCHEMA public')
  } finally {
    await client.end()
  }

  execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
    cwd: path.resolve(import.meta.dirname, '../..'),
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'inherit',
  })
}
