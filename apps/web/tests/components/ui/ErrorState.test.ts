import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ErrorState from '../../../src/components/ui/ErrorState.vue'

describe('ErrorState', () => {
  it('muestra el mensaje y emite retry al presionar Reintentar', async () => {
    const wrapper = mount(ErrorState, {
      props: { title: 'No pudimos cargar', description: 'Revisa tu conexión' },
    })
    expect(wrapper.text()).toContain('No pudimos cargar')
    expect(wrapper.text()).toContain('Revisa tu conexión')
    const retry = wrapper.findAll('button').find((b) => b.text() === 'Reintentar')
    await retry?.trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('se anuncia solo, y sin título dice que algo salió mal', () => {
    const wrapper = mount(ErrorState)

    expect(wrapper.attributes('role')).toBe('alert')
    expect(wrapper.get('h2').text()).toBe('Algo salió mal')
  })
})
