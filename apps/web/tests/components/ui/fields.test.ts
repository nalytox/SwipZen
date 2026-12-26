import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppInput from '../../../src/components/ui/AppInput.vue'
import AppSelect from '../../../src/components/ui/AppSelect.vue'
import AppTextarea from '../../../src/components/ui/AppTextarea.vue'

describe.each([
  ['AppInput', AppInput],
  ['AppSelect', AppSelect],
  ['AppTextarea', AppTextarea],
])('%s se ve como un campo', (_name, field) => {
  const draw = (error?: string) =>
    mount(field, { props: { label: 'Ciudad', hint: 'Donde vives.', options: [], error } })

  it('el rótulo, el valor y los mensajes van dentro del mismo bloque, en ese orden', () => {
    const wrapper = draw('Escribe tu ciudad.')

    expect(wrapper.classes()).toContain('bg-lilac-50')
    const parts = wrapper.findAll('label, input, select, textarea, p')
    expect(parts).toHaveLength(4)
    expect(parts[0]!.element.tagName).toBe('LABEL')
    expect(parts[2]!.text()).toBe('Escribe tu ciudad.')
    expect(parts[3]!.text()).toBe('Donde vives.')
  })

  it('con error, el rótulo y la línea de abajo pasan a rojo', () => {
    expect(draw().classes()).toContain('border-dim')
    expect(draw().get('label').classes()).toContain('text-ink-muted')

    const invalid = draw('Escribe tu ciudad.')
    expect(invalid.classes()).toContain('border-danger')
    expect(invalid.classes()).not.toContain('border-dim')
    expect(invalid.get('label').classes()).toContain('text-danger')
  })
})
