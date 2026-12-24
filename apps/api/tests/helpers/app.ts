import express, { type Express } from 'express'
import { errorHandler } from '../../src/middleware/errorHandler'

export function miniApp(setup: (app: Express) => void): Express {
  const app = express()
  app.use(express.json())
  setup(app)
  app.use(errorHandler)
  return app
}
