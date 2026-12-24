import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppBadge from '../../../src/components/ui/AppBadge.vue'

describe('AppBadge', () => {
  it('muestra su contenido con el tono pedido', () => {
    const wrapper = mount(AppBadge, { props: { tone: 'accept' }, slots: { default: 'Activa' } })

    expect(wrapper.text()).toBe('Activa')
    expect(wrapper.classes()).toContain('text-accept')
  })

  it('sin tono es neutra', () => {
    expect(mount(AppBadge).classes()).toContain('text-ink-muted')
  })
})
