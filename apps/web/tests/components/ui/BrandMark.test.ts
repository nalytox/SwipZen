import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BrandMark from '../../../src/components/ui/BrandMark.vue'

describe('BrandMark', () => {
  it.each([
    [undefined, 'fill-vivid', 'fill-ink'],
    ['on-lilac', 'fill-white', 'fill-ink'],
    ['on-ink', 'fill-lilac', 'fill-white'],
  ] as const)('con tono %s pinta la otra parte arriba y tú abajo', (tone, them, you) => {
    const halves = mount(BrandMark, { props: { tone } }).findAll('path')

    expect(halves.map((half) => half.classes())).toEqual([[them], [you]])
  })

  it('es decorativo: el nombre va escrito al lado', () => {
    expect(mount(BrandMark).attributes('aria-hidden')).toBe('true')
  })
})
