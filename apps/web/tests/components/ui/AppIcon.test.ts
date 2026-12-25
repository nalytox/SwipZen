import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppIcon from '../../../src/components/ui/AppIcon.vue'

describe('AppIcon', () => {
  it.each(['explore', 'pending', 'applications', 'matches', 'jobs', 'profile'] as const)(
    '%s es un dibujo decorativo de dos partes',
    (name) => {
      const svg = mount(AppIcon, { props: { name } }).get('svg')

      expect(svg.attributes('aria-hidden')).toBe('true')
      expect(svg.findAll('path')).toHaveLength(2)
    },
  )

  it('lo que falta por completar va solo en línea', () => {
    const outlined = (name: 'pending' | 'matches') =>
      mount(AppIcon, { props: { name } }).findAll('path[fill="none"]')

    expect(outlined('pending')).toHaveLength(1)
    expect(outlined('matches')).toHaveLength(0)
  })
})
