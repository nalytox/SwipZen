import {
  APPLICATION_STATUSES,
  ApplicationForCandidateSchema,
  JobOfferCardSchema,
  JobOfferPublicSchema,
  MatchDetailSchema,
} from '@swipzen/shared/common'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RouterView } from 'vue-router'
import { useToast } from '../../../src/composables/useToast'
import { formatSalary } from '../../../src/features/candidate/format'
import {
  SAMPLE_APPLICATIONS,
  SAMPLE_DECK,
  SAMPLE_MATCHES,
  SAMPLE_OFFERS,
  SAMPLE_PENDING,
} from '../../../src/features/candidate/sample'
import { mountView } from '../auth/mountView'

const OFFER = SAMPLE_OFFERS[0]!
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

const open = (path: string) => mountView(RouterView, path)

type Wrapper = Awaited<ReturnType<typeof open>>['wrapper']

function button(wrapper: Pick<Wrapper, 'findAll'>, text: string) {
  const found = wrapper.findAll('button').find((item) => item.text() === text)
  if (!found) throw new Error(`No hay un botón "${text}"`)
  return found
}

function article(wrapper: Wrapper, text: string) {
  const found = wrapper.findAll('article').find((item) => item.text().includes(text))
  if (!found) throw new Error(`No hay una tarjeta con "${text}"`)
  return found
}

const lastToast = () => useToast().toasts.value.at(-1)?.message

beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: true })),
  )
})

afterEach(() => {
  const { toasts, dismiss } = useToast()
  for (const { id } of [...toasts.value]) dismiss(id)
  vi.unstubAllGlobals()
})

describe('datos de ejemplo', () => {
  it.each([
    ['ofertas', JobOfferPublicSchema, SAMPLE_OFFERS],
    ['ofertas por completar', JobOfferCardSchema, SAMPLE_PENDING.map(({ offer }) => offer)],
    ['postulaciones', ApplicationForCandidateSchema, SAMPLE_APPLICATIONS],
    ['Matches', MatchDetailSchema, SAMPLE_MATCHES],
  ])('las %s cumplen su esquema', (_name, schema, items) => {
    expect(items.length).toBeGreaterThan(0)
    for (const item of items) expect(schema.safeParse(item).error).toBeUndefined()
  })

  it('hay una postulación por estado', () => {
    expect(SAMPLE_APPLICATIONS.map(({ status }) => status).sort()).toEqual(
      [...APPLICATION_STATUSES].sort(),
    )
  })
})

describe('pantallas del candidato', () => {
  it.each([
    ['/candidato', 'candidate.home', 'Ofertas para ti'],
    [`/candidato/ofertas/${OFFER.id}`, 'candidate.offer', OFFER.title],
    [`/candidato/ofertas/${OFFER.id}/postular`, 'candidate.apply', 'Postular'],
    ['/candidato/por-completar', 'candidate.pending', 'Por completar'],
    ['/candidato/postulaciones', 'candidate.applications', 'Postulaciones'],
    ['/candidato/matches', 'candidate.matches', 'Matches'],
  ])('%s muestra su título y el aviso de datos de ejemplo', async (path, name, title) => {
    const { wrapper, router } = await open(path)

    expect(router.currentRoute.value.name).toBe(name)
    expect(wrapper.findAll('h1').map((h1) => h1.text())).toEqual([title])
    expect(wrapper.get('[role="note"]').text()).toContain('Datos de ejemplo')
  })

  it('el menú lleva a las cinco pantallas principales, en orden', async () => {
    const { wrapper } = await open('/candidato')

    expect(
      wrapper
        .get('nav')
        .findAll('a')
        .map((link) => link.text()),
    ).toEqual(['Explorar', 'Por completar', 'Postulaciones', 'Matches', 'Perfil'])
  })

  it.each([
    ['/candidato', 'page'],
    [`/candidato/ofertas/${OFFER.id}`, 'true'],
    [`/candidato/ofertas/${OFFER.id}/postular`, 'true'],
  ])('en %s el menú tiene encendida "Explorar"', async (path, current) => {
    const { wrapper } = await open(path)

    const lit = wrapper.get('nav').findAll('[aria-current]')
    expect(lit.map((link) => [link.text(), link.attributes('aria-current')])).toEqual([
      ['Explorar', current],
    ])
  })

  it.each(['', '/postular'])(
    'una oferta desconocida%s ofrece volver a explorar',
    async (suffix) => {
      const { wrapper } = await open(`/candidato/ofertas/${UNKNOWN_ID}${suffix}`)

      expect(wrapper.text()).toContain('No encontramos esta oferta')
      const back = wrapper.get('main').get('a')
      expect(back.text()).toBe('Volver a explorar')
      expect(back.attributes('href')).toBe('/candidato')
    },
  )
})

describe('mazo', () => {
  const detailLink = (wrapper: Wrapper) => wrapper.get('[data-swipe-card] a').attributes('href')

  it('la tarjeta dice la empresa, el cargo, el sueldo y el resumen', async () => {
    const { wrapper } = await open('/candidato')
    const offer = SAMPLE_DECK[0]!

    for (const text of [offer.companyName, offer.title, formatSalary(offer), offer.summary]) {
      expect(wrapper.get('[data-swipe-card]').text()).toContain(text)
    }
  })

  it('el lugar y el contrato se leen como frase, sin repetir lo que ya dice el dato', async () => {
    const { wrapper } = await open('/candidato')
    const read: string[][] = []

    for (let decided = 0; decided < SAMPLE_DECK.length; decided++) {
      const lines = wrapper.get('[data-swipe-card]').findAll('p')
      // After the company and the salary, and before the summary.
      read.push(lines.slice(2, 4).map((line) => line.text()))
      await wrapper.get('[data-decision="reject"]').trigger('click')
    }

    expect(read).toEqual([
      ['Híbrido en Ciudad Arcilla', 'Contrato indefinido'],
      ['Presencial en Puerto Lumen', 'Plazo fijo, 6 meses'],
      ['Remoto (Latinoamérica)', 'Contrato indefinido'],
    ])
  })

  it('"Ver detalle" sigue a la oferta que está arriba', async () => {
    const { wrapper } = await open('/candidato')
    expect(detailLink(wrapper)).toBe(`/candidato/ofertas/${SAMPLE_DECK[0]!.id}`)

    await wrapper.get('[data-decision="reject"]').trigger('click')

    expect(detailLink(wrapper)).toBe(`/candidato/ofertas/${SAMPLE_DECK[1]!.id}`)
  })

  it('al terminar muestra el estado vacío', async () => {
    const { wrapper } = await open('/candidato')

    for (let decided = 0; decided < SAMPLE_DECK.length; decided++) {
      await wrapper.get('[data-decision="accept"]').trigger('click')
    }

    expect(wrapper.text()).toContain('Por ahora es todo')
  })
})

describe('detalle de la oferta', () => {
  it('muestra sus secciones y lleva a postular', async () => {
    const { wrapper } = await open(`/candidato/ofertas/${OFFER.id}`)

    expect(wrapper.text()).toContain(OFFER.sectionExperience)
    expect(wrapper.text()).toContain(OFFER.sectionProfile)
    expect(wrapper.text()).toContain(OFFER.sectionResponsibilities)
    expect(wrapper.find(`a[href="/candidato/ofertas/${OFFER.id}/postular"]`).exists()).toBe(true)
  })

  it('omite "Qué ofrecemos" si la oferta no lo trae', async () => {
    const offer = SAMPLE_OFFERS.find((item) => item.sectionBenefits === null)!
    const { wrapper } = await open(`/candidato/ofertas/${offer.id}`)

    expect(wrapper.text()).not.toContain('Qué ofrecemos')
  })
})

describe('por completar', () => {
  it('una oferta abierta se puede continuar o descartar', async () => {
    const { offer } = SAMPLE_PENDING.find((item) => item.isOpen)!
    const { wrapper } = await open('/candidato/por-completar')
    const card = article(wrapper, offer.title)

    expect(card.get('a').attributes('href')).toBe(`/candidato/ofertas/${offer.id}/postular`)
    await button(card, 'Descartar').trigger('click')
    expect(lastToast()).toBe('Disponible pronto')
  })

  it('una oferta que ya no está disponible solo se puede quitar de la lista', async () => {
    const { offer } = SAMPLE_PENDING.find((item) => !item.isOpen)!
    const { wrapper } = await open('/candidato/por-completar')
    const card = article(wrapper, offer.title)

    expect(card.text()).toContain('Ya no está disponible')
    expect(card.find('a').exists()).toBe(false)
    expect(card.findAll('button').map((item) => item.text())).toEqual(['Quitar de la lista'])
  })
})

describe('postulaciones', () => {
  it.each([
    ['PENDING', (name: string) => `${name} aún no responde`],
    ['MATCH', (name: string) => `Hiciste Match con ${name}`],
    ['REJECTED', (name: string) => `${name} no siguió contigo`],
    ['WITHDRAWN', (name: string) => `Te retiraste de ${name}`],
  ] as const)('con estado %s dice en qué va', async (status, phrase) => {
    const { jobOffer } = SAMPLE_APPLICATIONS.find((item) => item.status === status)!
    const { wrapper } = await open('/candidato/postulaciones')

    const row = wrapper.findAll('main li').find((item) => item.text().includes(jobOffer.title))!
    expect(row.text()).toContain(phrase(jobOffer.companyName))
    expect(row.find('button').exists()).toBe(false)
  })

  it('solo la aceptada pide confirmar o declinar el interés', async () => {
    const accepted = SAMPLE_APPLICATIONS.find(({ status }) => status === 'ACCEPTED')!
    const { wrapper } = await open('/candidato/postulaciones')
    const card = article(wrapper, accepted.jobOffer.title)

    expect(card.text()).toContain('Te toca a ti')
    expect(card.get('h2').text()).toBe(`Le interesas a ${accepted.jobOffer.companyName}`)
    expect(wrapper.get('main').findAll('article button')).toHaveLength(2)

    await button(card, 'Confirmar Match').trigger('click')
    expect(lastToast()).toBe('Disponible pronto')
  })
})

describe('matches', () => {
  const card = async (match: (typeof SAMPLE_MATCHES)[number]) =>
    article((await open('/candidato/matches')).wrapper, match.counterpart.name)

  const links = (wrapper: Awaited<ReturnType<typeof card>>) =>
    wrapper.findAll('a').map((link) => link.attributes('href'))

  it('con email y teléfono muestra ambos', async () => {
    const match = SAMPLE_MATCHES.find(({ counterpartContact: c }) => c.email && c.phone)!

    expect(links(await card(match))).toEqual([
      `mailto:${match.counterpartContact.email}`,
      `tel:${match.counterpartContact.phone!.replaceAll(' ', '')}`,
    ])
  })

  it('sin email muestra solo el teléfono', async () => {
    const match = SAMPLE_MATCHES.find(({ counterpartContact: c }) => !c.email && c.phone)!
    const wrapper = await card(match)

    expect(links(wrapper)).toEqual([`tel:${match.counterpartContact.phone!.replaceAll(' ', '')}`])
    expect(wrapper.text()).not.toMatch(/email|correo/i)
  })

  it('sin ningún contacto lo dice', async () => {
    const match = SAMPLE_MATCHES.find(({ counterpartContact: c }) => !c.email && !c.phone)!
    const wrapper = await card(match)

    expect(links(wrapper)).toEqual([])
    expect(wrapper.text()).toContain('no ha publicado datos de contacto')
  })
})
