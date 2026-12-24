import cookieParser from 'cookie-parser'
import cors from 'cors'
import express, { type Express } from 'express'
import helmet from 'helmet'
import { env } from './config/env'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'
import { createApiRouter } from './routes'

export function createApp({
  authRateLimit = env.authRateLimit,
}: { authRateLimit?: number } = {}): Express {
  const app = express()
  app.use(helmet())
  app.use(
    cors({
      origin: env.webOrigins,
      credentials: true,
      // Trae el nombre original de un CV; sin esto el navegador se lo oculta a la web.
      exposedHeaders: ['Content-Disposition'],
    }),
  )
  app.use(cookieParser())
  app.use(express.json())
  app.use('/api/v1', createApiRouter({ authRateLimit }))
  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
