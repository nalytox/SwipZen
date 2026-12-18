import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppSelect from '../../../src/components/ui/AppSelect.vue'

const options = [
  { value: 'REMOTE', label: 'Remoto' },
  { value: 'ONSITE', label: 'Presencial' },
]

describe('AppSelect', () => {
  it('muestra las opciones y emite update:modelValue', async () => {
    const wrapper = mount(AppSelect, { props: { label: 'Modalidad', modelValue: '', options } })
    const select = wrapper.get('select')
    expect(wrapper.get('label').attributes('for')).toBe(select.attributes('id'))
    expect(wrapper.findAll('option').map((o) => o.text())).toContain('Presencial')
    await select.setValue('ONSITE')
    expect(wrapper.emitted('update:modelValue')).toEqual([['ONSITE']])
  })
})
