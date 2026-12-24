import express, { type Express } from 'express'
import { createApp } from '../../src/app'
import { env } from '../../src/config/env'
import { errorHandler } from '../../src/middleware/errorHandler'
import { assertTestDatabaseUrl } from './test-database'

// Sin setup-env, la app usaría la base de desarrollo del .env (D-019).
assertTestDatabaseUrl(env.databaseUrl)

export function testApp({ authRateLimit = 1000 }: { authRateLimit?: number } = {}): Express {
  return createApp({ authRateLimit })
}

export function miniApp(setup: (app: Express) => void): Express {
  const app = express()
  app.use(express.json())
  setup(app)
  app.use(errorHandler)
  return app
}
