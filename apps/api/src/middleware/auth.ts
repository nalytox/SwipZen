import type { Role } from '@swipzen/shared/common'
import type { Request, RequestHandler } from 'express'
import { AppError } from '../lib/errors'
import { verifyAccessToken, type AuthenticatedUser } from '../lib/jwt'

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser
  }
}

function authenticate(req: Request): void {
  const token = /^Bearer (.+)$/i.exec(req.headers.authorization ?? '')?.[1]
  if (token) req.user = verifyAccessToken(token) ?? undefined
}

export function currentUser(req: Request): AuthenticatedUser {
  if (!req.user) throw new AppError('UNAUTHENTICATED')
  return req.user
}

export const optionalAuth: RequestHandler = (req, _res, next) => {
  authenticate(req)
  next()
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  authenticate(req)
  currentUser(req)
  next()
}

export function requireRole(role: Role): RequestHandler {
  return (req, _res, next) => {
    authenticate(req)
    if (currentUser(req).role !== role) throw new AppError('FORBIDDEN')
    next()
  }
}
