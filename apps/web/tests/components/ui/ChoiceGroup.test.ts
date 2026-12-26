import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ChoiceGroup from '../../../src/components/ui/ChoiceGroup.vue'

const props = {
  legend: '¿Tienes un portafolio en línea?',
  options: [
    { value: 'no', label: 'No' },
    { value: 'yes', label: 'Sí' },
  ],
}

describe('ChoiceGroup', () => {
  it('es un grupo de radios con su pregunta, y cada opción tiene su texto', () => {
    const wrapper = mount(ChoiceGroup, { props })

    expect(wrapper.element.tagName).toBe('FIELDSET')
    expect(wrapper.get('legend').text()).toBe('¿Tienes un portafolio en línea?')
    expect(wrapper.findAll('label').map((label) => label.text())).toEqual(['No', 'Sí'])
    expect(wrapper.findAll('label input[type="radio"]')).toHaveLength(2)
  })

  it('al elegir emite el valor de la opción', async () => {
    const wrapper = mount(ChoiceGroup, { props })

    await wrapper.get('input[value="yes"]').setValue(true)

    expect(wrapper.emitted('update:modelValue')).toEqual([['yes']])
  })

  it('marca la opción del v-model, y ninguna si todavía no hay respuesta', async () => {
    const wrapper = mount(ChoiceGroup, { props: { ...props, modelValue: null } })
    const checked = () =>
      wrapper
        .findAll<HTMLInputElement>('input')
        .filter((input) => input.element.checked)
        .map((input) => input.element.value)
    expect(checked()).toEqual([])

    await wrapper.setProps({ modelValue: 'no' })

    expect(checked()).toEqual(['no'])
  })

  it('las opciones de un grupo comparten nombre y dos grupos no se mezclan', () => {
    const wrapper = mount({
      components: { ChoiceGroup },
      setup: () => ({ props }),
      template: '<div><ChoiceGroup v-bind="props" /><ChoiceGroup v-bind="props" /></div>',
    })

    const names = wrapper.findAll('input').map((input) => input.attributes('name'))
    expect(names[0]).toBeTruthy()
    expect(names[1]).toBe(names[0])
    expect(names[3]).toBe(names[2])
    expect(names[2]).not.toBe(names[0])
  })

  it('la pregunta espera respuesta en lila y respondida queda clara', async () => {
    const wrapper = mount(ChoiceGroup, { props: { ...props, modelValue: null } })
    const background = () =>
      wrapper
        .get('legend')
        .classes()
        .filter((name) => name.startsWith('bg-'))
    expect(background()).toEqual(['bg-lilac'])

    await wrapper.setProps({ modelValue: 'yes' })

    expect(background()).toEqual(['bg-lilac-50'])
  })

  it('enlaza el error con el grupo, y sin error no describe nada', async () => {
    const wrapper = mount(ChoiceGroup, { props })
    expect(wrapper.attributes('aria-describedby')).toBeUndefined()

    await wrapper.setProps({ error: 'Responde esta pregunta para continuar.' })

    const id = wrapper.attributes('aria-describedby')
    expect(wrapper.get(`[id="${id}"]`).text()).toBe('Responde esta pregunta para continuar.')
  })

  it('con hideLegend la pregunta queda solo para el lector de pantalla', () => {
    const legend = mount(ChoiceGroup, { props: { ...props, hideLegend: true } }).get('legend')

    expect(legend.classes()).toEqual(['sr-only'])
    expect(legend.text()).toBe('¿Tienes un portafolio en línea?')
  })
})
