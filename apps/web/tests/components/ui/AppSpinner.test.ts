import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppSpinner from '../../../src/components/ui/AppSpinner.vue'

describe('AppSpinner', () => {
  it('dice qué está cargando a quien no ve el dibujo', () => {
    expect(mount(AppSpinner).get('[role="status"]').text()).toBe('Cargando')
    expect(mount(AppSpinner, { props: { label: 'Cargando tu perfil' } }).text()).toBe(
      'Cargando tu perfil',
    )
    expect(mount(AppSpinner).get('svg').attributes('aria-hidden')).toBe('true')
  })

  it('son dos mitades que con movimiento reducido quedan quietas', () => {
    const halves = mount(AppSpinner).findAll('path')

    expect(halves).toHaveLength(2)
    for (const half of halves) expect(half.classes()).toContain('motion-reduce:animate-none')
  })
})
