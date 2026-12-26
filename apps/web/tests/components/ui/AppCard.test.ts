import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppCard from '../../../src/components/ui/AppCard.vue'

describe('AppCard', () => {
  it('es un bloque claro y redondo entero, con la etiqueta que se le pida', () => {
    const wrapper = mount(AppCard, { props: { as: 'section' }, slots: { default: 'Hola' } })

    expect(wrapper.element.tagName).toBe('SECTION')
    expect(wrapper.text()).toBe('Hola')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['rounded-block', 'bg-lilac-50']))
  })
})
