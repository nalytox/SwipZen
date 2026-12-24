import type {
  AuthResponse,
  AuthUser,
  ForgotPasswordInput,
  LoginInput,
  RefreshInput,
  RegisterInput,
  ResetPasswordInput,
} from '@swipzen/shared/common'
import type { CookieOptions, Request, Response } from 'express'
import { env } from '../../config/env'
import { logger } from '../../lib/logger'
import { currentUser } from '../../middleware/auth'
import * as authService from './auth.service'
import { REFRESH_TOKEN_TTL_MS } from './auth.tokens'

const REFRESH_COOKIE = 'swipzen_refresh'

function refreshCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/api/v1/auth',
    maxAge: REFRESH_TOKEN_TTL_MS,
  }
}

function readRefreshCookie(req: Request): string | undefined {
  const value: unknown = req.cookies[REFRESH_COOKIE]
  // cookie-parser entrega como objeto una cookie que empieza con "j:".
  return typeof value === 'string' ? value : undefined
}

function isMobileClient(req: Request): boolean {
  return req.get('X-Client') === 'mobile'
}

function sendSession(
  res: Response<AuthResponse>,
  { refreshToken, ...session }: authService.Session,
  mobile: boolean,
): void {
  if (mobile) {
    res.json({ ...session, refreshToken })
    return
  }
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions())
  res.json(session)
}

export async function register(req: Request, res: Response<AuthResponse>) {
  const input: RegisterInput = req.body
  const session = await authService.register(input)
  await authService.logout(readRefreshCookie(req))
  sendSession(res.status(201), session, isMobileClient(req))
}

export async function login(req: Request, res: Response<AuthResponse>) {
  const input: LoginInput = req.body
  const session = await authService.login(input)
  // La cookie nueva pisa la anterior: su sesión quedaría abierta sin que nadie pueda cerrarla.
  await authService.logout(readRefreshCookie(req))
  sendSession(res, session, isMobileClient(req))
}

export async function refresh(req: Request, res: Response<AuthResponse>) {
  const { refreshToken }: RefreshInput = req.body
  const session = await authService.refresh(refreshToken ?? readRefreshCookie(req))
  // No mira X-Client: con ese header, un script de la página sacaría al body la cookie httpOnly.
  sendSession(res, session, refreshToken !== undefined)
}

export async function logout(req: Request, res: Response) {
  const { refreshToken }: RefreshInput = req.body
  const cookie = readRefreshCookie(req)
  await authService.logout(refreshToken)
  await authService.logout(cookie)
  // Otro sitio puede llamar sin la cookie, y el navegador obedecería si se le pide borrarla.
  if (cookie !== undefined) res.clearCookie(REFRESH_COOKIE, refreshCookieOptions())
  res.sendStatus(204)
}

export function forgotPassword(req: Request, res: Response) {
  const { email }: ForgotPasswordInput = req.body
  // Sin esperar: la demora o la falla del correo delatarían que la cuenta existe.
  authService.requestPasswordReset(email).catch((err: unknown) => {
    logger.error({ err }, 'Falló el envío del enlace para restablecer la contraseña')
  })
  res.sendStatus(204)
}

export async function resetPassword(req: Request, res: Response) {
  const input: ResetPasswordInput = req.body
  await authService.resetPassword(input)
  res.sendStatus(204)
}

export async function me(req: Request, res: Response<AuthUser>) {
  res.json(await authService.getMe(currentUser(req).id))
}
