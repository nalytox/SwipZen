import path from 'node:path'
import dotenv from 'dotenv'
import { z } from 'zod'

export type Env = {
  nodeEnv: 'development' | 'test' | 'production'
  port: number
  databaseUrl: string
  webOrigins: string[]
  jwtAccessSecret: string
  storageDir: string
  mail: { transport: 'memory' } | { transport: 'smtp'; host: string; port: number; from: string }
  authRateLimit: number
}

const apiRoot = path.resolve(import.meta.dirname, '../..')

const positiveInt = z.coerce.number().int().positive()

// Está en un repo público: quien lo lea podría firmar tokens de cualquier cuenta.
const EXAMPLE_SECRET = 'cambia-esto-por-un-secreto-largo'

const EnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: positiveInt.default(3000),
    DATABASE_URL: z.url(),
    WEB_ORIGIN: z
      .string()
      .transform((origins) => origins.split(','))
      .pipe(z.array(z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin))),
    JWT_ACCESS_SECRET: z.string().min(32),
    STORAGE_DIR: z.string().min(1).default('./storage'),
    AUTH_RATE_LIMIT: positiveInt.default(10),
  })
  .refine((vars) => vars.NODE_ENV !== 'production' || vars.JWT_ACCESS_SECRET !== EXAMPLE_SECRET, {
    path: ['JWT_ACCESS_SECRET'],
    error: 'En producción no puede ser el de .env.example',
  })
  .and(
    z.discriminatedUnion('MAIL_TRANSPORT', [
      z.object({ MAIL_TRANSPORT: z.literal('memory') }),
      z.object({
        MAIL_TRANSPORT: z.literal('smtp'),
        SMTP_HOST: z.string().min(1),
        SMTP_PORT: positiveInt,
        MAIL_FROM: z.string().min(1),
      }),
    ]),
  )

export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = EnvSchema.safeParse(source)
  if (!result.success) {
    throw new Error(`Variables de entorno inválidas:\n${z.prettifyError(result.error)}`)
  }
  const vars = result.data
  return {
    nodeEnv: vars.NODE_ENV,
    port: vars.PORT,
    databaseUrl: vars.DATABASE_URL,
    webOrigins: vars.WEB_ORIGIN,
    jwtAccessSecret: vars.JWT_ACCESS_SECRET,
    storageDir: path.resolve(apiRoot, vars.STORAGE_DIR),
    mail:
      vars.MAIL_TRANSPORT === 'smtp'
        ? { transport: 'smtp', host: vars.SMTP_HOST, port: vars.SMTP_PORT, from: vars.MAIL_FROM }
        : { transport: 'memory' },
    authRateLimit: vars.AUTH_RATE_LIMIT,
  }
}

// Un solo .env en la raíz; dotenv no pisa variables que ya vienen en el entorno.
dotenv.config({ path: path.resolve(apiRoot, '../../.env'), quiet: true })

export const env = parseEnv(process.env)
