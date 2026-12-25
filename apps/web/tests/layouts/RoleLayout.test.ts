import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'
import * as authApi from '../../src/api/auth'
import { ApiRequestError } from '../../src/api/client'
import { useToast } from '../../src/composables/useToast'
import RoleLayout from '../../src/layouts/RoleLayout.vue'
import { useAuthStore } from '../../src/stores/auth'

vi.mock('../../src/api/auth')

const Page = { template: '<p>Pantalla</p>' }

const routes: RouteRecordRaw[] = [
  { path: '/ingresar', component: Page },
  {
    path: '/candidato',
    component: Page,
    meta: { role: 'CANDIDATE' },
    children: [
      {
        path: '',
        name: 'candidate.home',
        component: Page,
        meta: { nav: { label: 'Inicio', icon: 'explore', order: 0 } },
      },
      {
        path: 'perfil',
        name: 'candidate.profile',
        component: Page,
        meta: { nav: { label: 'Perfil', icon: 'profile', order: 1 } },
      },
    ],
  },
]

describe('RoleLayout', () => {
  it.each([
    ['/candidato', 'Inicio'],
    ['/candidato/perfil', 'Perfil'],
  ])('en %s resalta solo "%s" en cada menú', async (path, label) => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push(path)
    const wrapper = mount(RoleLayout, {
      props: { role: 'CANDIDATE', areaLabel: 'candidato' },
      global: { plugins: [router, createPinia()] },
    })
    await flushPromises()

    const menus = wrapper.findAll('nav')
    expect(menus).toHaveLength(2)
    for (const menu of menus) {
      // By its color and not by aria-current, which RouterLink always sets.
      const highlighted = menu
        .findAll('a')
        .filter((a) => a.classes().some((name) => /^(before:)?bg-brand-200/.test(name)))
      expect(highlighted.map((a) => a.text())).toEqual([label])
    }
  })

  describe('Cerrar sesión', () => {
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
      const router = createRouter({ history: createMemoryHistory(), routes })
      await router.push('/candidato')
      const wrapper = mount(RoleLayout, {
        props: { role: 'CANDIDATE', areaLabel: 'candidato' },
        global: { plugins: [router, pinia] },
      })
      const button = wrapper.get('header button')
      await button.trigger('click')
      await flushPromises()
      return { auth, router, button }
    }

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
})
