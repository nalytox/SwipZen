import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppInput from '../../../src/components/ui/AppInput.vue'

describe('AppInput', () => {
  it('asocia el label al campo y emite update:modelValue', async () => {
    const wrapper = mount(AppInput, { props: { label: 'Correo', modelValue: '' } })
    const input = wrapper.get('input')
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    await input.setValue('ana@example.com')
    expect(wrapper.emitted('update:modelValue')).toEqual([['ana@example.com']])
  })

  it('con error marca aria-invalid y describe el campo con el mensaje', () => {
    const wrapper = mount(AppInput, {
      props: { label: 'Correo', modelValue: '', error: 'Correo inválido' },
    })
    const input = wrapper.get('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    const describedBy = input.attributes('aria-describedby') ?? ''
    expect(describedBy).not.toBe('')
    expect(wrapper.get(`#${describedBy.split(' ')[0]}`).text()).toBe('Correo inválido')
  })

  it('sin error no marca aria-invalid', () => {
    const wrapper = mount(AppInput, { props: { label: 'Correo', modelValue: '' } })
    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
  })

  it('con type="number" emite texto, como dice su tipo', async () => {
    const wrapper = mount(AppInput, {
      props: { label: 'Sueldo', modelValue: '' },
      attrs: { type: 'number' },
    })

    await wrapper.get('input').setValue('1500')

    expect(wrapper.emitted('update:modelValue')).toEqual([['1500']])
  })
})
