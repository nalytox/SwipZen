import {
  ForgotPasswordInputSchema,
  LoginInputSchema,
  RefreshInputSchema,
  RegisterInputSchema,
  ResetPasswordInputSchema,
} from '@swipzen/shared/common'
import { Router } from 'express'
import { requireAuth } from '../../middleware/auth'
import { createRateLimit } from '../../middleware/rateLimit'
import { validate } from '../../middleware/validate'
import * as controller from './auth.controller'

export function createAuthRouter(authRateLimit: number): Router {
  const router = Router()
  // La web llama a refresh en cada carga de página.
  const sessionRateLimit = createRateLimit(authRateLimit * 30)

  router.post(
    '/register',
    createRateLimit(authRateLimit),
    validate({ body: RegisterInputSchema }),
    controller.register,
  )
  router.post(
    '/login',
    createRateLimit(authRateLimit),
    validate({ body: LoginInputSchema }),
    controller.login,
  )
  router.post(
    '/refresh',
    sessionRateLimit,
    validate({ body: RefreshInputSchema }),
    controller.refresh,
  )
  router.post(
    '/logout',
    sessionRateLimit,
    validate({ body: RefreshInputSchema }),
    controller.logout,
  )
  router.post(
    '/forgot-password',
    createRateLimit(authRateLimit),
    validate({ body: ForgotPasswordInputSchema }),
    controller.forgotPassword,
  )
  router.post(
    '/reset-password',
    createRateLimit(authRateLimit),
    validate({ body: ResetPasswordInputSchema }),
    controller.resetPassword,
  )
  router.get('/me', sessionRateLimit, requireAuth, controller.me)

  return router
}
