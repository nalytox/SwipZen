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
})
