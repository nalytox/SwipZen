import { rateLimit } from 'express-rate-limit'
import type { RequestHandler } from 'express'
import { AppError } from '../lib/errors'

const WINDOW_MS = 15 * 60 * 1000

export function createRateLimit(limit: number): RequestHandler {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    // Con las cabeceras, quien comparte la IP vería cuándo refresca otra persona (D-024).
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new AppError('RATE_LIMITED')),
  })
}
