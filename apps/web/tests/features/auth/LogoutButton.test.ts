import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import * as authApi from '../../../src/api/auth'
import { ApiRequestError } from '../../../src/api/client'
import { useToast } from '../../../src/composables/useToast'
import LogoutButton from '../../../src/features/auth/LogoutButton.vue'
import { useAuthStore } from '../../../src/stores/auth'

vi.mock('../../../src/api/auth')

const { toasts, dismiss } = useToast()

beforeEach(() => {
  vi.clearAllMocks()
  for (const toast of toasts.value) dismiss(toast.id)
})

async function clickLogout() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const auth = useAuthStore()
  auth.accessToken = 'access-1'
  auth.user = {
    id: '7c1e1d6e-6f2b-4f53-9d3c-3f0f8f6f4a11',
    email: 'ana@example.com',
    role: 'CANDIDATE',
  }
  const Page = { template: '<p>Pantalla</p>' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/ingresar', component: Page },
      { path: '/candidato', component: Page },
    ],
  })
  await router.push('/candidato')
  const button = mount(LogoutButton, { global: { plugins: [router, pinia] } })
  await button.trigger('click')
  await flushPromises()
  return { auth, router, button }
}

describe('Cerrar sesión', () => {
  it('lleva a /ingresar cuando la API lo confirma', async () => {
    vi.mocked(authApi.logout).mockResolvedValueOnce(undefined)

    const { auth, router } = await clickLogout()

    expect(auth.isAuthenticated).toBe(false)
    expect(router.currentRoute.value.path).toBe('/ingresar')
    expect(toasts.value).toEqual([])
  })

  it('con la API caída avisa, no navega y deja reintentar', async () => {
    vi.mocked(authApi.logout).mockRejectedValueOnce(
      new ApiRequestError(0, 'INTERNAL', 'No pudimos conectar con el servidor.'),
    )

    const { auth, router, button } = await clickLogout()

    expect(auth.isAuthenticated).toBe(true)
    expect(router.currentRoute.value.path).toBe('/candidato')
    expect(toasts.value).toMatchObject([
      { kind: 'error', message: 'No pudimos cerrar tu sesión. Inténtalo de nuevo.' },
    ])
    expect(button.attributes('disabled')).toBeUndefined()
  })
})
