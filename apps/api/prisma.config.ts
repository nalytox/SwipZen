import path from 'node:path'
import dotenv from 'dotenv'
import { defineConfig, env } from 'prisma/config'

// Un solo .env en la raíz; dotenv no pisa variables que ya vienen en el entorno.
dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env'), quiet: true })

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: env('DATABASE_URL') },
})
