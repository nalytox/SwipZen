import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BrandLogo from '../../../src/components/ui/BrandLogo.vue'

describe('BrandLogo', () => {
  it('un lector de pantalla lee el nombre, porque las letras son dibujo', () => {
    const wrapper = mount(BrandLogo)

    expect(wrapper.attributes()).toMatchObject({ role: 'img', 'aria-label': 'SwipeZen' })
    expect(wrapper.text()).toBe('')
  })

  it('cada palabra contrasta con su mitad', () => {
    const paths = mount(BrandLogo).findAll('path')

    expect(paths.map((path) => path.classes())).toEqual([
      ['fill-white'],
      ['fill-ink'],
      ['fill-ink'],
      ['fill-white'],
    ])
  })
})
