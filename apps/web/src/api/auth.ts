import {
  AuthResponseSchema,
  AuthUserSchema,
  type AuthResponse,
  type AuthUser,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
} from '@swipzen/shared/common'
import { apiFetch } from './client'

export function login(input: LoginInput): Promise<AuthResponse> {
  return apiFetch('/auth/login', { method: 'POST', body: input, schema: AuthResponseSchema })
}

export function register(input: RegisterInput): Promise<AuthResponse> {
  return apiFetch('/auth/register', { method: 'POST', body: input, schema: AuthResponseSchema })
}

// Web mode: the refresh token travels in the httpOnly cookie, so the body stays empty (C-05).
export function refresh(): Promise<AuthResponse> {
  return apiFetch('/auth/refresh', { method: 'POST', schema: AuthResponseSchema })
}

export function logout(): Promise<void> {
  return apiFetch<void>('/auth/logout', { method: 'POST' })
}

export function me(): Promise<AuthUser> {
  return apiFetch('/auth/me', { schema: AuthUserSchema })
}

export function forgotPassword(input: ForgotPasswordInput): Promise<void> {
  return apiFetch<void>('/auth/forgot-password', { method: 'POST', body: input })
}

export function resetPassword(input: ResetPasswordInput): Promise<void> {
  return apiFetch<void>('/auth/reset-password', { method: 'POST', body: input })
}
