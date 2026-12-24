import { rateLimit } from 'express-rate-limit'
import type { RequestHandler } from 'express'
import { AppError } from '../lib/errors'

const WINDOW_MS = 15 * 60 * 1000

export function createRateLimit(limit: number): RequestHandler {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    handler: (_req, _res, next) => next(new AppError('RATE_LIMITED')),
  })
}
