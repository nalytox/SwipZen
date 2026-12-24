import type { ErrorRequestHandler, RequestHandler } from 'express'
import { AppError } from '../lib/errors'
import { logger } from '../lib/logger'

// body-parser y el router de Express marcan con un status 4xx lo que es culpa de la petición.
function isBadRequest(err: unknown): boolean {
  return (
    err instanceof Error &&
    'status' in err &&
    typeof err.status === 'number' &&
    err.status >= 400 &&
    err.status < 500
  )
}

function toAppError(err: unknown): AppError {
  if (err instanceof AppError && err.code !== 'INTERNAL') return err
  return new AppError(isBadRequest(err) ? 'VALIDATION_ERROR' : 'INTERNAL')
}

export const notFoundHandler: RequestHandler = () => {
  throw new AppError('NOT_FOUND')
}

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, next) => {
  const error = toAppError(err)
  if (error.code === 'INTERNAL') logger.error({ err, method: req.method, path: req.path })
  if (res.headersSent) {
    // Express corta la conexión e imprime lo que reciba: el error original puede traer datos personales.
    next(error)
    return
  }
  const { code, message, details } = error
  res.status(error.status).json({ error: { code, message, details } })
}
