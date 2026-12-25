import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppIcon from '../../../src/components/ui/AppIcon.vue'

describe('AppIcon', () => {
  it('dibuja un svg decorativo', () => {
    const svg = mount(AppIcon, { props: { name: 'match' } }).get('svg')
    expect(svg.attributes('aria-hidden')).toBe('true')
    expect(svg.find('path').exists()).toBe(true)
  })
})
