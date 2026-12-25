import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { EmblemKind } from '../../../src/components/ui/emblem'
import PaperEmblem from '../../../src/components/ui/PaperEmblem.vue'

const draw = (seed: string, kind?: EmblemKind, own?: boolean) =>
  mount(PaperEmblem, { props: { seed, kind, own } }).html()

const NAMES = Array.from({ length: 40 }, (_, index) => `Empresa ${index}`)

describe('PaperEmblem', () => {
  it('el mismo nombre se dibuja siempre igual', () => {
    expect(draw('Nubetrigo Software')).toBe(draw('Nubetrigo Software'))
  })

  it.each<[EmblemKind, number]>([
    ['company', 20],
    ['person', 10],
  ])('nombres distintos dan dibujos variados (%s)', (kind, atLeast) => {
    expect(new Set(NAMES.map((name) => draw(name, kind))).size).toBeGreaterThanOrEqual(atLeast)
  })

  it('una persona nunca queda cabeza abajo', () => {
    for (const name of NAMES) expect(draw(name, 'person')).toMatch(/scale\(-?1 1\)/)
  })

  it('el amarillo es de la otra parte: el emblema propio no lo lleva', () => {
    for (const kind of ['company', 'person'] as const) {
      expect(draw('Ana Ejemplo', kind)).toContain('fill-match')
      expect(draw('Ana Ejemplo', kind, true)).not.toContain('fill-match')
    }
  })

  it('es decorativo: quien usa un lector de pantalla ya oye el nombre', () => {
    expect(mount(PaperEmblem, { props: { seed: 'Ana' } }).attributes('aria-hidden')).toBe('true')
  })
})
