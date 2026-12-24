import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'
import RoleLayout from '../../src/layouts/RoleLayout.vue'

const Page = { template: '<p>Pantalla</p>' }

const routes: RouteRecordRaw[] = [
  {
    path: '/candidato',
    component: Page,
    meta: { role: 'CANDIDATE' },
    children: [
      {
        path: '',
        name: 'candidate.home',
        component: Page,
        meta: { nav: { label: 'Inicio', icon: 'home', order: 0 } },
      },
      {
        path: 'perfil',
        name: 'candidate.profile',
        component: Page,
        meta: { nav: { label: 'Perfil', icon: 'user', order: 1 } },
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
      const highlighted = menu.findAll('a').filter((a) => a.classes('!text-brand-700'))
      expect(highlighted.map((a) => a.text())).toEqual([label])
    }
  })
})
