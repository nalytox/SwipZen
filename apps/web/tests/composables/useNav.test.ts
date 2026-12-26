import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'
import { useNav, type NavItem } from '../../src/composables/useNav'

const Empty = { render: () => null }

const routes: RouteRecordRaw[] = [
  {
    path: '/candidato',
    component: Empty,
    meta: { role: 'CANDIDATE' },
    children: [
      {
        path: 'perfil',
        name: 'candidate.profile',
        component: Empty,
        meta: { nav: { label: 'Perfil', icon: 'profile', order: 3 } },
      },
      {
        path: '',
        name: 'candidate.home',
        component: Empty,
        meta: { nav: { label: 'Inicio', icon: 'jobs', order: 1 } },
      },
      { path: 'oculta', name: 'candidate.hidden', component: Empty },
      {
        path: 'explorar',
        name: 'candidate.feed',
        component: Empty,
        meta: { nav: { label: 'Explorar', icon: 'explore', order: 2 } },
      },
    ],
  },
  {
    path: '/empresa',
    component: Empty,
    meta: { role: 'EMPLOYER' },
    children: [
      {
        path: '',
        name: 'employer.home',
        component: Empty,
        meta: { nav: { label: 'Inicio', icon: 'jobs', order: 1 } },
      },
    ],
  },
]

function navFor(role: 'CANDIDATE' | 'EMPLOYER'): NavItem[] {
  let items: NavItem[] = []
  const router = createRouter({ history: createMemoryHistory(), routes })
  mount(
    defineComponent({
      setup() {
        items = useNav(role)
        return () => h('div')
      },
    }),
    { global: { plugins: [router] } },
  )
  return items
}

describe('useNav', () => {
  it('devuelve las rutas del rol con nav, ordenadas por order', () => {
    expect(navFor('CANDIDATE')).toEqual([
      { name: 'candidate.home', label: 'Inicio', icon: 'jobs' },
      { name: 'candidate.feed', label: 'Explorar', icon: 'explore' },
      { name: 'candidate.profile', label: 'Perfil', icon: 'profile' },
    ])
  })

  it('no mezcla las rutas del otro rol', () => {
    expect(navFor('EMPLOYER')).toEqual([{ name: 'employer.home', label: 'Inicio', icon: 'jobs' }])
  })
})
