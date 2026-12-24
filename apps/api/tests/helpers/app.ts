import express, { type Express } from 'express'
import { createApp } from '../../src/app'
import { errorHandler } from '../../src/middleware/errorHandler'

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
