import { JOB_CATEGORIES } from '@swipzen/shared/common'
import { enableAutoUnmount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { useToast } from '../../../src/composables/useToast'
import { mountEmployer } from './mountEmployer'

const { toasts, dismiss } = useToast()

enableAutoUnmount(afterEach)

afterEach(() => {
  for (const toast of toasts.value) dismiss(toast.id)
})

async function mountForm() {
  const { wrapper } = await mountEmployer('/empresa/ofertas/nueva')
  const button = (text: string) => wrapper.findAll('main button').find((b) => b.text() === text)!
  const field = (label: string) => {
    const id = wrapper
      .findAll('main label')
      .find((l) => l.text() === label)
      ?.attributes('for')
    if (!id) throw new Error(`No hay un campo «${label}»`)
    return wrapper.get(`[id="${id}"]`)
  }
  const questions = () => wrapper.findAll<HTMLInputElement>('main fieldset input[type="text"]')
  return { wrapper, button, field, questions }
}

describe('formulario de oferta', () => {
  it('marca los campos obligatorios y deja opcionales el sueldo y Qué ofrecemos', async () => {
    const { field } = await mountForm()

    for (const label of [
      'Título *',
      'Empresa *',
      'Ubicación *',
      'Modalidad *',
      'Contrato *',
      'Categoría *',
      'Resumen *',
      'Experiencia *',
      'Perfil *',
      'Funciones *',
    ]) {
      expect(field(label).attributes('required'), label).toBeDefined()
    }
    for (const label of ['Sueldo desde', 'Hasta', 'Moneda', 'Qué ofrecemos']) {
      expect(field(label).attributes('required'), label).toBeUndefined()
    }
  })

  it.each(['Borrador', 'Publicar'])(
    '%s envía el formulario, y avisa que llega pronto',
    async (text) => {
      const { wrapper, button } = await mountForm()
      expect(button(text).attributes('type')).toBe('submit')

      await wrapper.get('main form').trigger('submit')

      expect(toasts.value.map((t) => t.message)).toEqual(['Disponible pronto'])
    },
  )

  it('la categoría sale de la lista común', async () => {
    const { field } = await mountForm()

    const options = field('Categoría *')
      .findAll('option:not([disabled])')
      .map((option) => option.text())
    expect(options).toEqual([...JOB_CATEGORIES])
  })
})

describe('editor de preguntas', () => {
  it('agrega una pregunta obligatoria, con el foco en su texto y hasta 200 caracteres', async () => {
    const { wrapper, button, questions } = await mountForm()
    expect(questions()).toHaveLength(0)

    await button('Agregar pregunta').trigger('click')

    const [question] = questions()
    expect(document.activeElement).toBe(question!.element)
    expect(question!.attributes('maxlength')).toBe('200')
    expect(question!.attributes('required')).toBeDefined()
    const checkbox = wrapper.get<HTMLInputElement>('main fieldset input[type="checkbox"]')
    expect(checkbox.element.checked).toBe(true)
    await checkbox.setValue(false)
    expect(checkbox.element.checked).toBe(false)
  })

  it('quita solo la pregunta elegida y conserva las demás', async () => {
    const { wrapper, button, questions } = await mountForm()
    for (const text of ['Uno', 'Dos', 'Tres']) {
      await button('Agregar pregunta').trigger('click')
      await questions().at(-1)!.setValue(text)
    }
    await wrapper.findAll('main fieldset input[type="checkbox"]')[2]!.setValue(false)

    await wrapper.get('button[aria-label="Quitar pregunta 2"]').trigger('click')

    expect(questions().map((q) => q.element.value)).toEqual(['Uno', 'Tres'])
    expect(
      wrapper
        .findAll<HTMLInputElement>('main fieldset input[type="checkbox"]')
        .map((c) => c.element.checked),
    ).toEqual([true, false])
    expect(document.activeElement).toBe(button('Agregar pregunta').element)
  })

  it('no deja pasar de 10 preguntas', async () => {
    const { wrapper, button, questions } = await mountForm()
    for (let i = 0; i < 10; i++) await button('Agregar pregunta').trigger('click')

    expect(questions()).toHaveLength(10)
    expect(button('Agregar pregunta').attributes('disabled')).toBeDefined()

    await wrapper.get('button[aria-label="Quitar pregunta 1"]').trigger('click')
    expect(button('Agregar pregunta').attributes('disabled')).toBeUndefined()
  })
})
