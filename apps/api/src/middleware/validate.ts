import type { RequestHandler } from 'express'
import { z, type ZodType } from 'zod'
import { es } from 'zod/locales'
import { AppError } from '../lib/errors'

// Los mensajes de details pueden terminar en un formulario.
z.config(es())

export const idParams = z.object({ id: z.uuid() })

function parse(schema: ZodType, value: unknown): unknown {
  const result = schema.safeParse(value)
  if (result.success) return result.data
  const details = result.error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }))
  throw new AppError('VALIDATION_ERROR', { details })
}

export function validate(schemas: {
  body?: ZodType
  query?: ZodType
  params?: ZodType
}): RequestHandler {
  return (req, res, next) => {
    // Una URL con un id mal formado no existe.
    if (schemas.params && !schemas.params.safeParse(req.params).success) {
      throw new AppError('NOT_FOUND')
    }
    // req.query no se puede asignar en Express 5.
    if (schemas.query) res.locals.query = parse(schemas.query, req.query)
    // Sin body, Express 5 deja req.body en undefined.
    if (schemas.body) req.body = parse(schemas.body, req.body ?? {})
    next()
  }
}
