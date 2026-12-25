import type { EmployerProfile } from '@swipzen/shared/employer'
import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiRequestError } from '../../../src/api/client'
import { getOwnProfile } from '../../../src/api/employer/profile'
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

async function mountProfile() {
  const { wrapper } = await mountEmployer('/empresa/perfil')
  const main = wrapper.get('main')
  return {
    main,
    button: (text: string) => main.findAll('button').find((b) => b.text() === text)!,
    // The value next to a label in the read-only view.
    value: (label: string) =>
      main
        .findAll('dt')
        .find((dt) => dt.text() === label)
        ?.element.parentElement?.querySelector('dd')
        ?.textContent?.trim(),
  }
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(getOwnProfile).mockResolvedValue(PROFILE)
})

enableAutoUnmount(afterEach)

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
