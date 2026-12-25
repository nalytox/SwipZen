import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import EmptyState from '../../../src/components/ui/EmptyState.vue'

describe('EmptyState', () => {
  it('muestra título y descripción', () => {
    const wrapper = mount(EmptyState, {
      props: { title: 'Sin ofertas', description: 'Vuelve más tarde' },
    })
    expect(wrapper.text()).toContain('Sin ofertas')
    expect(wrapper.text()).toContain('Vuelve más tarde')
  })

  it('lleva sus botones en la mitad de abajo, y sin botones no deja una mitad vacía', () => {
    const halves = (slots?: Record<string, string>) => {
      const { element }: { element: Element } = mount(EmptyState, {
        props: { title: 'Sin ofertas' },
        slots,
      })
      return Array.from(element.children).map((half) => half.textContent)
    }

    expect(halves({ default: '<button>Volver a empezar</button>' })).toEqual([
      'Sin ofertas',
      'Volver a empezar',
    ])
    expect(halves()).toEqual(['Sin ofertas'])
  })
})
