import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../src/App.vue'
import { routes } from '../src/router'
import { deferred } from './deferred'

vi.mock('../src/api/auth')

afterEach(() => {
  vi.restoreAllMocks()
})

describe('App', () => {
  it('muestra la ruta actual con la marca del producto', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/ingresar')
    const wrapper = mount(App, { global: { plugins: [router, pinia] } })
    await flushPromises()
    expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe('SwipeZen')
    expect(wrapper.find('form').exists()).toBe(true)
  })

  describe('durante la carga inicial', () => {
    function mountWithGuard(guard: () => Promise<void>) {
      const pinia = createPinia()
      setActivePinia(pinia)
      const router = createRouter({ history: createMemoryHistory(), routes })
      router.beforeEach(guard)
      // Installing the router starts the first navigation, as in main.ts.
      return mount(App, { global: { plugins: [router, pinia] } })
    }

    it('muestra el spinner hasta que la primera navegación termina', async () => {
      const restore = deferred<void>()
      const wrapper = mountWithGuard(() => restore.promise)
      await flushPromises()
      expect(wrapper.find('[role="status"]').text()).toBe('Cargando')

      restore.resolve()
      await vi.waitFor(() => expect(wrapper.find('form').exists()).toBe(true))

      expect(wrapper.find('[role="status"]').exists()).toBe(false)
    })

    it('si la primera navegación falla, cambia el spinner por un error con reintento', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.spyOn(console, 'warn').mockImplementation(() => {})
      const wrapper = mountWithGuard(() => Promise.reject(new Error('chunk')))
      await flushPromises()

      expect(wrapper.find('[role="status"]').exists()).toBe(false)
      expect(wrapper.get('[role="alert"]').text()).toContain('Reintentar')
    })
  })
})
