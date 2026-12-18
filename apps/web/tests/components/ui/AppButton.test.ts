import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppButton from '../../../src/components/ui/AppButton.vue'

describe('AppButton', () => {
  it('emite click cuando está habilitado', async () => {
    const wrapper = mount(AppButton, { slots: { default: 'Guardar' } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('con loading queda deshabilitado, muestra el spinner y no emite click', async () => {
    const wrapper = mount(AppButton, { props: { loading: true }, slots: { default: 'Guardar' } })
    const button = wrapper.get('button')
    expect(button.attributes('disabled')).toBeDefined()
    expect(button.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('[role="status"]').exists()).toBe(true)
    await button.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('usa type button por defecto', () => {
    const wrapper = mount(AppButton)
    expect(wrapper.get('button').attributes('type')).toBe('button')
  })
})
