import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import HalvesFigure from '../../../src/components/ui/HalvesFigure.vue'

type Props = InstanceType<typeof HalvesFigure>['$props']

function draw(props: Props) {
  return mount(HalvesFigure, { props })
    .findAll('path')
    .map((half) => ({
      x: Number(/^translate\((\d+)\)$/.exec(half.attributes('transform') ?? '')?.[1]),
      paint: half.classes(),
    }))
}

describe('HalvesFigure', () => {
  it('corridas o alineadas', () => {
    const [them, you] = draw({ them: 'full', you: 'full' })
    expect(you!.x).toBeGreaterThan(them!.x)

    const [themAligned, youAligned] = draw({ them: 'full', you: 'full', aligned: true })
    expect(youAligned!.x).toBe(themAligned!.x)
  })

  it('la otra parte va arriba, en vivo, y tú abajo, en tinta', () => {
    expect(draw({ them: 'full', you: 'full' }).map(({ paint }) => paint)).toEqual([
      ['fill-vivid'],
      ['fill-ink'],
    ])
  })

  it('sobre lila, la otra parte va en blanco', () => {
    expect(draw({ them: 'full', you: 'full', tone: 'on-lilac' }).map(({ paint }) => paint)).toEqual(
      [['fill-white'], ['fill-ink']],
    )
  })

  it('la que falta va en línea, del color de quien debe responder', () => {
    expect(draw({ them: 'outline', you: 'full' })[0]!.paint).toEqual(['fill-none', 'stroke-vivid'])
    expect(draw({ them: 'full', you: 'outline' })[1]!.paint).toEqual(['fill-none', 'stroke-ink'])
  })

  it.each([
    ['them', { them: 'faded', you: 'none' }, { them: 'outline', you: 'none' }],
    ['you', { them: 'none', you: 'faded' }, { them: 'none', you: 'outline' }],
  ] as const)(
    'si queda solo %s, va al centro, en lila o en línea gris',
    (_half, faded, outline) => {
      const centered = draw({ them: 'full', you: 'full', aligned: true })[0]!.x

      expect(draw(faded)).toEqual([{ x: centered, paint: ['fill-lilac'] }])
      expect(draw(outline)).toEqual([{ x: centered, paint: ['fill-none', 'stroke-dim'] }])
    },
  )

  it('es decorativo: siempre va con una frase', () => {
    const figure = mount(HalvesFigure, { props: { them: 'full', you: 'full' } })
    expect(figure.attributes('aria-hidden')).toBe('true')
  })
})
