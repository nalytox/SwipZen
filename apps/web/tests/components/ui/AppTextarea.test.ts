import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppTextarea from '../../../src/components/ui/AppTextarea.vue'

describe('AppTextarea', () => {
  it('emite update:modelValue y marca el error', async () => {
    const wrapper = mount(AppTextarea, {
      props: { label: 'Descripción', modelValue: '', error: 'Requerido' },
    })
    const textarea = wrapper.get('textarea')
    expect(wrapper.get('label').attributes('for')).toBe(textarea.attributes('id'))
    expect(textarea.attributes('aria-invalid')).toBe('true')
    await textarea.setValue('Hola')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Hola']])
  })
})
