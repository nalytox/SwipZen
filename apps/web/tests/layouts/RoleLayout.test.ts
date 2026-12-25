import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'
import RoleLayout from '../../src/layouts/RoleLayout.vue'

vi.mock('../../src/api/auth')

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
        meta: { nav: { label: 'Inicio', icon: 'explore', order: 0 } },
      },
      {
        path: 'ofertas/:id',
        name: 'candidate.offer',
        component: Page,
        meta: { navParent: 'candidate.home' },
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

async function mountLayout(path: string) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  const wrapper = mount(RoleLayout, {
    props: { role: 'CANDIDATE', areaLabel: 'Candidato' },
    global: { plugins: [router, createPinia()] },
  })
  await flushPromises()
  return wrapper
}

describe('RoleLayout', () => {
  // The link of an open screen leads to another page, so there it is not the current one.
  it.each([
    ['/candidato', 'Inicio', 'page'],
    ['/candidato/perfil', 'Perfil', 'page'],
    ['/candidato/ofertas/1', 'Inicio', 'true'],
  ])('en %s enciende solo "%s" en cada menú', async (path, label, current) => {
    const menus = (await mountLayout(path)).findAll('nav')

    expect(menus).toHaveLength(2)
    for (const menu of menus) {
      const lit = menu.findAll('a[aria-current]')
      expect(lit.map((a) => [a.text(), a.attributes('aria-current')])).toEqual([[label, current]])
      // Its color depends on that attribute, so both always tell the same.
      for (const link of menu.findAll('a'))
        expect(link.classes()).toContain('aria-[current]:text-ink')
    }
  })

  it('"Cerrar sesión" va en la barra de escritorio y no en el menú del teléfono', async () => {
    const wrapper = await mountLayout('/candidato')

    expect(wrapper.findAll('button').map((button) => button.text())).toEqual(['Cerrar sesión'])
    expect(wrapper.get('header').find('button').exists()).toBe(true)
  })
})
