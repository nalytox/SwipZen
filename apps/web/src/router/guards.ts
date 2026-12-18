import type { Role } from '@swipzen/shared/common'
import type { RouteLocationNormalized, RouteLocationRaw } from 'vue-router'
import type { useAuthStore } from '../stores/auth'

export const LOGIN_PATH = '/ingresar'

const HOME_ROUTE: Record<Role, string> = {
  CANDIDATE: 'candidate.home',
  EMPLOYER: 'employer.home',
}

export function homeRoute(role: Role): RouteLocationRaw {
  return { name: HOME_ROUTE[role] }
}

// Only same-origin paths: "//host" and "/\host" are treated by browsers as external URLs.
export function safeRedirect(value: unknown): string | null {
  if (typeof value !== 'string') return null
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null
  return value
}

export function createAuthGuard(auth: ReturnType<typeof useAuthStore>) {
  let restoreAttempted = false

  return async (to: RouteLocationNormalized): Promise<RouteLocationRaw | true> => {
    if (!restoreAttempted) {
      restoreAttempted = true
      if (!auth.isAuthenticated) await auth.restore()
    }

    const role = auth.isAuthenticated ? auth.role : null
    const requiredRole = to.meta.role

    if (requiredRole) {
      if (!role) return { path: LOGIN_PATH, query: { redirect: to.fullPath } }
      if (role !== requiredRole) return homeRoute(role)
    }

    if (to.meta.guestOnly && role) return homeRoute(role)

    return true
  }
}
