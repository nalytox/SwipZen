import { enableAutoUnmount, flushPromises } from '@vue/test-utils'
import type { CandidateProfile } from '@swipzen/shared/candidate'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { countFeed, getFeed } from '../../../src/api/candidate/feed'
import { getOwnProfile } from '../../../src/api/candidate/profile'
import { deferred } from '../../deferred'
import { mountExplore, NOT_FOUND, offerCard, OFFLINE, page, stubScreen } from './mountExplore'
import { PROFILE } from './mountProfile'

vi.mock('../../../src/api/candidate/feed')
vi.mock('../../../src/api/candidate/profile')

const OPEN = '/candidato?filtros=1'
const RANCAGUA = '06101'
const NUNOA = '13120'

beforeEach(() => {
  vi.resetAllMocks()
  stubScreen()
  vi.mocked(getFeed).mockResolvedValue(page([offerCard(1), offerCard(2)]))
  vi.mocked(countFeed).mockResolvedValue(2)
  vi.mocked(getOwnProfile).mockResolvedValue({ ...PROFILE, comunaCode: RANCAGUA })
})

enableAutoUnmount(afterEach)

afterEach(() => {
  vi.unstubAllGlobals()
})

async function openDistance(path = OPEN) {
  const view = await mountExplore(path)
  const block = () => view.main.get('[role="group"][aria-label="Distancia"]')
  return {
    ...view,
    block,
    says: () =>
      block()
        .findAll('[aria-live="polite"] p')
        .map((line) => line.text())
        .join(' '),
    isOff: (name: string) => view.button(name)!.attributes('aria-disabled') === 'true',
    hasComunaField: () => block().find('select').exists(),
    query: () => view.router.currentRoute.value.query,
  }
}

describe('distancia', () => {
  it('parte sin límite y avanza paso a paso desde la comuna del perfil', async () => {
    const { click, says, isOff, query, hasComunaField } = await openDistance()
    expect(says()).toBe('Sin límite desde cualquier comuna')
    expect(hasComunaField()).toBe(false)
    expect(isOff('Más lejos')).toBe(true)
    expect(isOff('Más cerca')).toBe(false)

    for (const km of [100, 50, 25, 10, 5]) {
      await click('Más cerca')
      expect(says()).toBe(`Hasta ${km} km de Rancagua`)
      expect(query()).toMatchObject({ distancia: String(km), comuna: RANCAGUA })
    }
    expect(vi.mocked(countFeed).mock.lastCall![0]).toEqual({ distanceKm: 5, comunaCode: RANCAGUA })
    expect(isOff('Más cerca')).toBe(true)

    await click('Más lejos')
    expect(says()).toBe('Hasta 10 km de Rancagua')
  })

  it('en el extremo el botón no hace nada y conserva el foco', async () => {
    const { click, button, says, isOff } = await openDistance(
      `${OPEN}&distancia=10&comuna=${RANCAGUA}`,
    )
    await click('Más cerca')
    expect(isOff('Más cerca')).toBe(true)
    await click('Más cerca')
    expect(says()).toBe('Hasta 5 km de Rancagua')
    expect(button('Más cerca')!.attributes('disabled')).toBeUndefined()
    expect(document.activeElement).toBe(button('Más cerca')!.element)
  })

  it('después de 100 km vuelve a quedar sin límite y la URL, limpia', async () => {
    const { click, says, query } = await openDistance(`${OPEN}&distancia=100&comuna=${NUNOA}`)
    expect(says()).toBe('Hasta 100 km de Ñuñoa')
    await click('Más lejos')
    expect(says()).toBe('Sin límite desde cualquier comuna')
    expect(query()).toEqual({ filtros: '1' })
    // The comuna of the address is remembered while the panel is open.
    await click('Más cerca')
    expect(query()).toMatchObject({ distancia: '100', comuna: NUNOA })
  })

  it('con solo remoto no aplica, y al sumar otra modalidad vuelve', async () => {
    const { click, says, isOff, query, main } = await openDistance(
      `${OPEN}&distancia=25&comuna=${RANCAGUA}`,
    )
    await click('Remoto')
    expect(says()).toBe('No aplica en ofertas remotas')
    expect(isOff('Más cerca')).toBe(true)
    expect(isOff('Más lejos')).toBe(true)
    await click('Más lejos')
    expect(query()).toMatchObject({ distancia: '25', comuna: RANCAGUA })
    expect(vi.mocked(countFeed).mock.lastCall![0]).toEqual({ modality: ['REMOTE'] })

    await click('Híbrido')
    expect(main.text()).toContain('Híbrido o remoto')
    expect(says()).toBe('Hasta 25 km de Rancagua')
  })

  it('«Limpiar» también la quita, y vuelve a la comuna del perfil', async () => {
    const { click, says, query } = await openDistance(`${OPEN}&distancia=25&comuna=${NUNOA}`)
    await click('Limpiar')
    expect(says()).toBe('Sin límite desde cualquier comuna')
    expect(query()).toEqual({ filtros: '1' })
    await click('Más cerca')
    expect(says()).toBe('Hasta 100 km de Rancagua')
  })

  it('«Quitar filtros», desde el mazo vacío, también vuelve a la comuna del perfil', async () => {
    vi.mocked(getFeed).mockResolvedValue(page([]))
    const { click, says } = await openDistance(`${OPEN}&distancia=5&comuna=${NUNOA}`)
    await click('Quitar filtros')
    expect(says()).toBe('Sin límite desde cualquier comuna')
    await click('Más cerca')
    expect(says()).toBe('Hasta 100 km de Rancagua')
  })
})

describe('la comuna', () => {
  it.each([
    ['no tiene perfil', () => Promise.reject(NOT_FOUND)],
    ['el perfil no carga', () => Promise.reject(OFFLINE)],
    ['el perfil no la trae', () => Promise.resolve({ ...PROFILE, comunaCode: null })],
    ['la del perfil ya no existe', () => Promise.resolve({ ...PROFILE, comunaCode: '99999' })],
  ])('se elige en el panel si %s', async (_case, answer) => {
    vi.mocked(getOwnProfile).mockImplementation(answer)
    const { click, field, says, isOff, query } = await openDistance()
    expect(isOff('Más cerca')).toBe(true)
    expect(isOff('Más lejos')).toBe(true)
    await click('Más cerca')
    expect(query()).toEqual({ filtros: '1' })

    await field('Tu comuna').setValue(NUNOA)
    await flushPromises()
    // Without a limit it does not filter, so it does not go in the address.
    expect(query()).toEqual({ filtros: '1' })
    expect(isOff('Más cerca')).toBe(false)
    await click('Más cerca')
    expect(says()).toBe('Hasta 100 km de Ñuñoa')

    // It can be corrected with a limit already set.
    await field('Tu comuna').setValue(RANCAGUA)
    await flushPromises()
    expect(query()).toMatchObject({ distancia: '100', comuna: RANCAGUA })
  })

  it('«Limpiar» también deja sin elegir la del panel', async () => {
    vi.mocked(getOwnProfile).mockRejectedValue(NOT_FOUND)
    const { click, field, isOff } = await openDistance()
    await field('Tu comuna').setValue(NUNOA)
    await click('Limpiar')
    expect(field('Tu comuna').element.value).toBe('')
    expect(isOff('Más cerca')).toBe(true)
  })

  it('la elegida en el panel se esconde con solo remoto', async () => {
    vi.mocked(getOwnProfile).mockRejectedValue(NOT_FOUND)
    const { click, hasComunaField } = await openDistance()
    expect(hasComunaField()).toBe(true)
    await click('Remoto')
    expect(hasComunaField()).toBe(false)
  })

  it('el perfil se pide solo al abrir el panel', async () => {
    const { follow } = await mountExplore('/candidato')
    expect(getOwnProfile).not.toHaveBeenCalled()
    await follow('Filtros')
    expect(getOwnProfile).toHaveBeenCalledOnce()
  })

  it('si el perfil llega tarde, los botones lo esperan y miden desde su comuna', async () => {
    const answer = deferred<CandidateProfile>()
    vi.mocked(getOwnProfile).mockReturnValue(answer.promise)
    const { click, says, isOff } = await openDistance()
    expect(isOff('Más cerca')).toBe(true)

    answer.resolve({ ...PROFILE, comunaCode: RANCAGUA })
    await flushPromises()
    expect(isOff('Más cerca')).toBe(false)
    await click('Más cerca')
    expect(says()).toBe('Hasta 100 km de Rancagua')
  })

  it('un perfil que llega tarde no cambia la comuna de la URL', async () => {
    const answer = deferred<CandidateProfile>()
    vi.mocked(getOwnProfile).mockReturnValue(answer.promise)
    const { click, says, isOff, hasComunaField } = await openDistance(
      `${OPEN}&distancia=50&comuna=${NUNOA}`,
    )
    expect(isOff('Más cerca')).toBe(false)
    expect(hasComunaField()).toBe(false)
    await click('Más lejos')
    await click('Más lejos')

    answer.resolve({ ...PROFILE, comunaCode: RANCAGUA })
    await flushPromises()
    await click('Más cerca')
    expect(says()).toBe('Hasta 100 km de Ñuñoa')
  })

  it('cerrar el panel cancela la petición del perfil', async () => {
    const answer = deferred<CandidateProfile>()
    vi.mocked(getOwnProfile).mockReturnValue(answer.promise)
    const { click, titles, router } = await openDistance()
    const signal = vi.mocked(getOwnProfile).mock.lastCall![0]!
    await click('Ver 2 ofertas')
    expect(titles()).not.toContain('Filtros')
    expect(signal.aborted).toBe(true)

    answer.resolve(PROFILE)
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe('/candidato')
  })
})
