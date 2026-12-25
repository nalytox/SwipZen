import type { EmployerProfile } from '@swipzen/shared/employer'
import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { ApiRequestError } from '../../../src/api/client'
import { getOwnProfile, saveOwnProfile } from '../../../src/api/employer/profile'
import { useToast } from '../../../src/composables/useToast'
import { deferred } from '../../deferred'
import { mountEmployer } from './mountEmployer'

vi.mock('../../../src/api/employer/profile')

const PROFILE: EmployerProfile = {
  id: '2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69',
  companyName: 'Panadería Tres Hornos',
  description: 'Pan de masa madre para cafeterías y almacenes.',
  city: 'San Fernando',
  country: 'Chile',
  website: 'https://treshornos.example',
  logoFileId: null,
  contactEmail: 'personas@treshornos.example',
  phone: '+56 9 0000 0000',
}

// What the API answers until the company saves its profile for the first time (D-022).
const NO_PROFILE = new ApiRequestError(404, 'NOT_FOUND', 'Completa el perfil de tu empresa.')

const { toasts, dismiss } = useToast()

async function mountProfile() {
  const { wrapper } = await mountEmployer('/empresa/perfil')
  const main = wrapper.get('main')
  const button = (text: string) => main.findAll('button').find((b) => b.text() === text)!
  const field = (label: string) => {
    const id = main
      .findAll('label')
      .find((l) => l.text() === label)
      ?.attributes('for')
    if (!id) throw new Error(`No hay un campo «${label}»`)
    return main.get<HTMLInputElement>(`[id="${id}"]`)
  }
  return {
    main,
    button,
    field,
    // What a screen reader reads after the name of the field: first its error, then its hint.
    description: (label: string) =>
      field(label)
        .attributes('aria-describedby')
        ?.split(' ')
        .map((id) => main.get(`[id="${id}"]`).text())
        .join(' '),
    // The value next to a label in the read-only view.
    value: (label: string) =>
      main
        .findAll('dt')
        .find((dt) => dt.text() === label)
        ?.element.parentElement?.querySelector('dd')
        ?.textContent?.trim(),
    edit: () => button('Editar perfil').trigger('click'),
    submit: async () => {
      await main.get('form').trigger('submit')
      await flushPromises()
    },
  }
}

const scrollTo = vi.fn()

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('scrollTo', scrollTo)
  vi.mocked(getOwnProfile).mockResolvedValue(PROFILE)
})

enableAutoUnmount(afterEach)

afterEach(() => {
  for (const toast of toasts.value) dismiss(toast.id)
  vi.unstubAllGlobals()
})

describe('ficha de la empresa', () => {
  it('mientras carga muestra el aviso de carga', async () => {
    const answer = deferred<EmployerProfile>()
    vi.mocked(getOwnProfile).mockReturnValueOnce(answer.promise)

    const { main } = await mountProfile()
    expect(main.find('[role="status"]').exists()).toBe(true)
    expect(main.find('form').exists()).toBe(false)

    answer.resolve(PROFILE)
    await flushPromises()
    expect(main.find('[role="status"]').exists()).toBe(false)
    expect(main.text()).toContain('Panadería Tres Hornos')
  })

  it('muestra los datos de la empresa y avisa que el contacto es privado', async () => {
    const { main, value } = await mountProfile()

    expect(main.get('h1').text()).toBe('Perfil de empresa')
    expect(main.get('h2').text()).toBe('Panadería Tres Hornos')
    expect(main.text()).toContain('San Fernando, Chile')
    expect(main.text()).toContain('Pan de masa madre para cafeterías y almacenes.')
    const website = main.get('a')
    expect(website.text()).toBe('https://treshornos.example')
    expect(website.attributes('href')).toBe('https://treshornos.example')
    expect(value('Correo de contacto')).toBe('personas@treshornos.example')
    expect(value('Teléfono')).toBe('+56 9 0000 0000')
    expect(main.text()).toContain('solo los ven las personas con las que haces Match')
  })

  it('lo que falta se lee "Sin completar"', async () => {
    vi.mocked(getOwnProfile).mockResolvedValue({ ...PROFILE, contactEmail: null, phone: null })

    const { value } = await mountProfile()

    expect(value('Correo de contacto')).toBe('Sin completar')
    expect(value('Teléfono')).toBe('Sin completar')
    expect(value('Sitio web')).toBe('https://treshornos.example')
  })

  it('con solo el nombre, dice qué falta y no deja un enlace vacío', async () => {
    vi.mocked(getOwnProfile).mockResolvedValue({
      ...PROFILE,
      description: null,
      city: null,
      country: null,
      website: null,
    })

    const { main, value } = await mountProfile()

    expect(value('Sitio web')).toBe('Sin completar')
    expect(main.find('a').exists()).toBe(false)
    expect(main.text()).toContain('Ciudad y país sin completar')
    expect(main.text()).toContain('Descripción sin completar')
  })

  it('si no se puede cargar, avisa y deja reintentar', async () => {
    vi.mocked(getOwnProfile).mockRejectedValueOnce(
      new ApiRequestError(500, 'INTERNAL', 'Ocurrió un error inesperado. Inténtalo más tarde.'),
    )

    const { main, button } = await mountProfile()
    expect(main.get('[role="alert"]').text()).toContain('Inténtalo más tarde.')
    expect(main.find('form').exists()).toBe(false)

    await button('Reintentar').trigger('click')
    await flushPromises()
    expect(getOwnProfile).toHaveBeenCalledTimes(2)
    expect(main.find('[role="alert"]').exists()).toBe(false)
    expect(main.get('h2').text()).toBe('Panadería Tres Hornos')
  })
})

describe('completar el perfil por primera vez', () => {
  beforeEach(() => {
    vi.mocked(getOwnProfile).mockRejectedValue(NO_PROFILE)
  })

  it('una empresa nueva ve el formulario vacío, sin Cancelar', async () => {
    const { main, button, field } = await mountProfile()

    expect(main.find('[role="alert"]').exists()).toBe(false)
    expect(main.text()).toContain('Cuéntales quiénes son a las personas que buscan trabajo.')
    expect(main.text()).toContain('Al guardar podrás subir el logo.')
    for (const label of [
      'Nombre de la empresa *',
      'Descripción',
      'Ciudad',
      'País',
      'Sitio web',
      'Correo de contacto',
      'Teléfono',
    ]) {
      expect(field(label).element.value, label).toBe('')
    }
    expect(main.text()).toContain('solo los ven las personas con las que haces Match')
    expect(button('Cancelar')).toBeUndefined()
    expect(button('Editar perfil')).toBeUndefined()
  })

  it('guarda los siete campos y muestra la ficha', async () => {
    vi.mocked(saveOwnProfile).mockResolvedValue({
      ...PROFILE,
      description: null,
      phone: null,
      website: null,
    })
    const { main, button, field, value, submit } = await mountProfile()

    await field('Nombre de la empresa *').setValue(' Panadería Tres Hornos ')
    await field('Ciudad').setValue('San Fernando')
    await field('País').setValue('Chile')
    await field('Correo de contacto').setValue('Personas@TresHornos.example')
    await submit()

    expect(saveOwnProfile).toHaveBeenCalledExactlyOnceWith({
      companyName: 'Panadería Tres Hornos',
      description: null,
      city: 'San Fernando',
      country: 'Chile',
      contactEmail: 'personas@treshornos.example',
      phone: null,
      website: null,
    })
    expect(main.find('form').exists()).toBe(false)
    expect(main.get('h2').text()).toBe('Panadería Tres Hornos')
    expect(value('Teléfono')).toBe('Sin completar')
    expect(toasts.value).toMatchObject([
      { kind: 'success', message: 'Guardamos el perfil de tu empresa.' },
    ])
    expect(document.activeElement).toBe(button('Editar perfil').element)
  })

  it('con datos inválidos no llama a la API y lleva el foco al primer error', async () => {
    const { field, description, submit } = await mountProfile()

    await field('Sitio web').setValue('treshornos.example')
    await field('Teléfono').setValue('123')
    await submit()

    expect(saveOwnProfile).not.toHaveBeenCalled()
    expect(description('Nombre de la empresa *')).toBe('Este campo es obligatorio.')
    expect(description('Sitio web')).toBe('Escribe la dirección completa, con https://')
    expect(description('Teléfono')).toBe('Escribe un teléfono válido, por ejemplo +56 9 1234 5678.')
    expect(document.activeElement).toBe(field('Nombre de la empresa *').element)
  })

  it('un correo inválido se explica en español', async () => {
    const { field, description, submit } = await mountProfile()

    await field('Nombre de la empresa *').setValue('Panadería Tres Hornos')
    await field('Correo de contacto').setValue('personas@')
    await submit()

    expect(saveOwnProfile).not.toHaveBeenCalled()
    expect(description('Correo de contacto')).toBe('Ingresa un correo válido.')
    expect(document.activeElement).toBe(field('Correo de contacto').element)
  })

  it('si la API falla, muestra el mensaje y conserva lo escrito', async () => {
    vi.mocked(saveOwnProfile).mockRejectedValueOnce(
      new ApiRequestError(0, 'INTERNAL', 'No pudimos conectar con el servidor.'),
    )
    const { main, field, submit } = await mountProfile()

    await field('Nombre de la empresa *').setValue('Panadería Tres Hornos')
    await field('Descripción').setValue('Pan de masa madre.')
    await submit()

    expect(main.get('[role="alert"]').text()).toBe('No pudimos conectar con el servidor.')
    expect(field('Nombre de la empresa *').element.value).toBe('Panadería Tres Hornos')
    expect(field('Descripción').element.value).toBe('Pan de masa madre.')
    expect(toasts.value).toEqual([])

    vi.mocked(saveOwnProfile).mockResolvedValueOnce(PROFILE)
    await submit()
    expect(main.find('[role="alert"]').exists()).toBe(false)
    expect(main.get('h2').text()).toBe('Panadería Tres Hornos')
  })

  it('un doble clic en Guardar envía una sola vez', async () => {
    const answer = deferred<EmployerProfile>()
    vi.mocked(saveOwnProfile).mockReturnValue(answer.promise)
    const { button, field } = await mountProfile()
    await field('Nombre de la empresa *').setValue('Panadería Tres Hornos')

    const save = button('Guardar perfil').element
    for (const detail of [1, 2]) {
      save.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))
      await nextTick()
    }

    expect(saveOwnProfile).toHaveBeenCalledTimes(1)
  })
})

describe('editar el perfil', () => {
  it('parte de lo guardado, con el foco en el primer campo', async () => {
    const { field, edit } = await mountProfile()

    await edit()

    expect(field('Nombre de la empresa *').element.value).toBe('Panadería Tres Hornos')
    expect(field('Descripción').element.value).toBe(
      'Pan de masa madre para cafeterías y almacenes.',
    )
    expect(field('Ciudad').element.value).toBe('San Fernando')
    expect(field('País').element.value).toBe('Chile')
    expect(field('Sitio web').element.value).toBe('https://treshornos.example')
    expect(field('Correo de contacto').element.value).toBe('personas@treshornos.example')
    expect(field('Teléfono').element.value).toBe('+56 9 0000 0000')
    expect(document.activeElement).toBe(field('Nombre de la empresa *').element)
  })

  it('al guardar manda también lo que no cambió y muestra lo que responde la API', async () => {
    vi.mocked(saveOwnProfile).mockResolvedValue({ ...PROFILE, phone: '+56 9 1111 1111' })
    const { main, button, field, value, edit, submit } = await mountProfile()

    await edit()
    await field('Teléfono').setValue('+56 9 1111 1111')
    await submit()

    expect(saveOwnProfile).toHaveBeenCalledExactlyOnceWith({
      companyName: 'Panadería Tres Hornos',
      description: 'Pan de masa madre para cafeterías y almacenes.',
      city: 'San Fernando',
      country: 'Chile',
      website: 'https://treshornos.example',
      contactEmail: 'personas@treshornos.example',
      phone: '+56 9 1111 1111',
    })
    expect(main.find('form').exists()).toBe(false)
    expect(value('Teléfono')).toBe('+56 9 1111 1111')
    expect(document.activeElement).toBe(button('Editar perfil').element)
  })

  it.each(['Guardar perfil', 'Cancelar'])(
    'al salir con %s la página parte de arriba, porque el formulario es más largo que la ficha',
    async (action) => {
      vi.mocked(saveOwnProfile).mockResolvedValue(PROFILE)
      const { button, edit } = await mountProfile()
      await edit()
      expect(scrollTo).not.toHaveBeenCalled()

      await button(action).trigger('click')
      await flushPromises()

      expect(scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0)
    },
  )

  it('Cancelar vuelve a la ficha y descarta los cambios', async () => {
    const { main, button, field, edit } = await mountProfile()

    await edit()
    await field('Nombre de la empresa *').setValue('Otro nombre')
    await button('Cancelar').trigger('click')
    await flushPromises()

    expect(main.find('form').exists()).toBe(false)
    expect(main.get('h2').text()).toBe('Panadería Tres Hornos')
    expect(document.activeElement).toBe(button('Editar perfil').element)
    expect(saveOwnProfile).not.toHaveBeenCalled()

    await edit()
    expect(field('Nombre de la empresa *').element.value).toBe('Panadería Tres Hornos')
  })

  it('mientras guarda no se puede cancelar', async () => {
    const answer = deferred<EmployerProfile>()
    vi.mocked(saveOwnProfile).mockReturnValue(answer.promise)
    const { main, button, edit } = await mountProfile()

    await edit()
    await main.get('form').trigger('submit')
    expect(button('Cancelar').attributes('disabled')).toBeDefined()

    answer.reject(new ApiRequestError(0, 'INTERNAL', 'No pudimos conectar con el servidor.'))
    await flushPromises()
    expect(button('Cancelar').attributes('disabled')).toBeUndefined()
  })
})
