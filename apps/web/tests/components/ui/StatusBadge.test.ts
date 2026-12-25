import { mount } from '@vue/test-utils'
import { APPLICATION_STATUSES, type ApplicationStatus } from '@swipzen/shared/common'
import { describe, expect, it } from 'vitest'
import StatusBadge from '../../../src/components/ui/StatusBadge.vue'

const labels: [ApplicationStatus, string][] = [
  ['PENDING', 'Pendiente'],
  ['ACCEPTED', 'Te aceptaron'],
  ['REJECTED', 'No seleccionada'],
  ['WITHDRAWN', 'Retirada'],
  ['MATCH', 'Match'],
]

describe('StatusBadge', () => {
  it.each(labels)('muestra la etiqueta de %s', (status, label) => {
    expect(mount(StatusBadge, { props: { status } }).text()).toBe(label)
  })

  it.each<[ApplicationStatus, string]>([
    ['PENDING', 'Pendiente'],
    ['ACCEPTED', 'Aceptada'],
    ['REJECTED', 'Rechazada'],
    ['WITHDRAWN', 'Retirada'],
    ['MATCH', 'Match'],
  ])('en la vista de empresa, %s se lee "%s"', (status, label) => {
    expect(mount(StatusBadge, { props: { status, audience: 'EMPLOYER' } }).text()).toBe(label)
  })

  it.each(['CANDIDATE', 'EMPLOYER'] as const)('%s ve un dibujo distinto por estado', (audience) => {
    const drawings = APPLICATION_STATUSES.map((status) =>
      mount(StatusBadge, { props: { status, audience } }).get('svg').html(),
    )
    expect(new Set(drawings).size).toBe(APPLICATION_STATUSES.length)
  })

  it('en una pendiente, cada parte ve puesto el papel de quien postuló', () => {
    const drawing = (audience: 'CANDIDATE' | 'EMPLOYER') =>
      mount(StatusBadge, { props: { status: 'PENDING', audience } })
        .get('svg')
        .html()
    expect(drawing('CANDIDATE')).toContain('fill-brand-400')
    expect(drawing('CANDIDATE')).not.toContain('fill-match')
    expect(drawing('EMPLOYER')).toContain('fill-match')
    expect(drawing('EMPLOYER')).not.toContain('fill-brand-400')
  })
})
