import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { useToast } from '../../../src/composables/useToast'
import ApplyWizard from '../../../src/features/candidate/applications/ApplyWizard.vue'
import { SAMPLE_OFFERS } from '../../../src/features/candidate/sample'

enableAutoUnmount(afterEach)

const OFFER = {
  ...SAMPLE_OFFERS[0]!,
  questions: [
    { id: 'q-optional', text: '¿Tienes portafolio?', position: 2, isRequired: false },
    { id: 'q-required', text: '¿Puedes viajar?', position: 1, isRequired: true },
  ],
}

function mountWizard(offer = OFFER) {
  const wrapper = mount(ApplyWizard, { attachTo: document.body, props: { offer } })
  const submit = async () => {
    await wrapper.get('form').trigger('submit')
    await nextTick()
  }
  return {
    wrapper,
    heading: () => wrapper.get('h2').text(),
    answer: (question: number, value: 'Sí' | 'No') =>
      wrapper
        .findAll('fieldset')
        [question]!.findAll('label')
        .find((label) => label.text() === value)!
        .get('input')
        .setValue(true),
    next: submit,
    back: async () => {
      await wrapper
        .findAll('button')
        .find((item) => item.text() === 'Anterior')!
        .trigger('click')
      await nextTick()
    },
  }
}

describe('asistente de postulación', () => {
  it('ordena las preguntas por posición y marca las opcionales', () => {
    const { wrapper } = mountWizard()

    const legends = wrapper.findAll('legend').map((legend) => legend.text())
    expect(legends[0]).toBe('¿Puedes viajar?')
    expect(legends[1]).toContain('(opcional)')
  })

  it('un doble clic avanza un solo paso', async () => {
    const { wrapper, heading, answer } = mountWizard()
    await answer(0, 'Sí')
    const submit = wrapper.get<HTMLButtonElement>('button[type="submit"]').element

    for (const detail of [1, 2]) {
      submit.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))
      await nextTick()
    }

    expect(heading()).toBe('Paso 2 de 5: Revisa tus respuestas')
  })

  it('no avanza sin responder las obligatorias y lleva el foco a la que falta', async () => {
    const { wrapper, heading, next, answer } = mountWizard()

    await next()

    expect(heading()).toBe('Paso 1 de 5: Preguntas')
    const missing = wrapper.findAll('fieldset')[0]!
    expect(missing.text()).toContain('Responde esta pregunta para continuar')
    expect(missing.element.contains(document.activeElement)).toBe(true)
    expect(wrapper.findAll('fieldset')[1]!.text()).not.toContain('Responde esta pregunta')

    await answer(0, 'No')
    expect(wrapper.text()).not.toContain('Responde esta pregunta')
    await next()
    expect(heading()).toBe('Paso 2 de 5: Revisa tus respuestas')
  })

  it('recorre los cinco pasos, enfoca cada título y termina con el aviso', async () => {
    const { wrapper, heading, next, answer } = mountWizard()
    await answer(0, 'Sí')

    await next()
    expect(document.activeElement).toBe(wrapper.get('h2').element)
    expect(wrapper.text()).toContain('¿Puedes viajar?Sí')
    expect(wrapper.text()).toContain('¿Tienes portafolio?Sin responder')

    await next()
    expect(heading()).toBe('Paso 3 de 5: Carta de interés')
    const letter = wrapper.get('textarea')
    expect(letter.attributes('maxlength')).toBe('2000')
    await letter.setValue('Me gusta el equipo.')
    expect(wrapper.text()).toContain('19 de 2000')

    await next()
    expect(heading()).toBe('Paso 4 de 5: Resumen')
    expect(wrapper.text()).toContain('Me gusta el equipo.')

    await next()
    expect(heading()).toBe('Paso 5 de 5: Confirma tu postulación')
    expect(document.activeElement).toBe(wrapper.get('h2').element)
    expect(useToast().toasts.value).toHaveLength(0)

    await next()
    expect(heading()).toBe('Paso 5 de 5: Confirma tu postulación')
    expect(useToast().toasts.value.at(-1)?.message).toBe('Disponible pronto')
  })

  it('volver conserva las respuestas', async () => {
    const { wrapper, heading, next, back, answer } = mountWizard()
    await answer(0, 'No')
    await next()
    await back()

    expect(heading()).toBe('Paso 1 de 5: Preguntas')
    const checked = wrapper.findAll<HTMLInputElement>('input').filter((i) => i.element.checked)
    expect(checked).toHaveLength(1)
    expect(checked[0]!.element.closest('label')?.textContent?.trim()).toBe('No')
  })

  it('sin preguntas lo dice y deja avanzar', async () => {
    const { wrapper, heading, next } = mountWizard({ ...OFFER, questions: [] })
    expect(wrapper.text()).toContain('Esta oferta no tiene preguntas')

    await next()
    expect(heading()).toBe('Paso 2 de 5: Revisa tus respuestas')
  })
})
