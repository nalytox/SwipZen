import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '../src/App.vue'
import { routes } from '../src/router'

vi.mock('../src/api/auth')

describe('App', () => {
  it('muestra la ruta actual con la marca del producto', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/ingresar')
    const wrapper = mount(App, { global: { plugins: [router, pinia] } })
    await flushPromises()
    expect(wrapper.text()).toContain('SwipZen')
    expect(wrapper.find('form').exists()).toBe(true)
  })
})
