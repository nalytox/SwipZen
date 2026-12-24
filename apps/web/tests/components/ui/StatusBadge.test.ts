import { mount } from '@vue/test-utils'
import type { ApplicationStatus } from '@swipzen/shared/common'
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
})
