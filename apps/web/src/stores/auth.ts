import type {
  AuthResponse,
  AuthUser,
  LoginInput,
  RegisterInput,
  Role,
} from '@swipzen/shared/common'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as authApi from '../api/auth'
import { ApiRequestError, configureAuth } from '../api/client'
import { LOGIN_PATH } from '../router/guards'

export const useAuthStore = defineStore('auth', () => {
  // Memory only (C-05): the refresh cookie restores the session after a reload.
  const accessToken = ref<string | null>(null)
  const user = ref<AuthUser | null>(null)

  const isAuthenticated = computed(() => accessToken.value !== null && user.value !== null)
  const role = computed<Role | null>(() => user.value?.role ?? null)

  let refreshInFlight: Promise<boolean> | null = null
  let restorePromise: Promise<boolean> | null = null

  function setSession(session: AuthResponse): void {
    accessToken.value = session.accessToken
    user.value = session.user
  }

  function clearSession(): void {
    accessToken.value = null
    user.value = null
  }

  async function login(input: LoginInput): Promise<void> {
    setSession(await authApi.login(input))
  }

  async function register(input: RegisterInput): Promise<void> {
    setSession(await authApi.register(input))
  }

  async function logout(): Promise<void> {
    try {
      await authApi.logout()
    } catch {
      // The local session must end even if the API is unreachable.
    } finally {
      clearSession()
    }
  }

  // The client also dedupes, but restore() calls this directly: both must share one cookie rotation.
  function refresh(): Promise<boolean> {
    refreshInFlight ??= authApi
      .refresh()
      .then((session) => {
        setSession(session)
        return true
      })
      .catch((error: unknown) => {
        // Offline, a 429 or a 500 say nothing about the cookie: the screen can still retry.
        if (!(error instanceof ApiRequestError && error.status === 401)) throw error
        clearSession()
        return false
      })
      .finally(() => {
        refreshInFlight = null
      })
    return refreshInFlight
  }

  function restore(): Promise<boolean> {
    restorePromise ??= refresh()
    return restorePromise
  }

  async function handleAuthFailure(): Promise<void> {
    clearSession()
    // Imported lazily because the router's guards depend on this store.
    const { router } = await import('../router')
    // A failure that arrives once on the login page must not nest another redirect.
    if (router.currentRoute.value.path === LOGIN_PATH) return
    await router.push({
      path: LOGIN_PATH,
      query: { redirect: router.currentRoute.value.fullPath },
    })
  }

  configureAuth({
    getToken: () => accessToken.value,
    refresh,
    onAuthFailure: () => {
      void handleAuthFailure()
    },
  })

  return {
    accessToken,
    user,
    isAuthenticated,
    role,
    login,
    register,
    logout,
    refresh,
    restore,
  }
})
