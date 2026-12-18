import { describe, expect, it } from 'vitest'
import {
  APPLICATION_STATUSES,
  APPLICATION_TRANSITIONS,
  canTransition,
  type ApplicationStatus,
  type ApplicationTransition,
} from '../src/common'

describe('canTransition', () => {
  const valid: [ApplicationTransition, ApplicationStatus][] = [
    ['ACCEPT', 'PENDING'],
    ['REJECT', 'PENDING'],
    ['WITHDRAW', 'PENDING'],
    ['WITHDRAW', 'ACCEPTED'],
    ['CONFIRM_MATCH', 'ACCEPTED'],
  ]

  it.each(valid)('permite %s desde %s', (transition, from) => {
    expect(canTransition(from, transition)).toBe(true)
  })

  it('rechaza todo lo que no está en la tabla de C-01', () => {
    const allowed = new Set(valid.map(([t, f]) => `${t}:${f}`))
    for (const transition of Object.keys(APPLICATION_TRANSITIONS) as ApplicationTransition[]) {
      for (const status of APPLICATION_STATUSES) {
        expect(canTransition(status, transition)).toBe(allowed.has(`${transition}:${status}`))
      }
    }
  })

  it('casos negativos explícitos', () => {
    expect(canTransition('ACCEPTED', 'ACCEPT')).toBe(false)
    expect(canTransition('MATCH', 'WITHDRAW')).toBe(false)
    expect(canTransition('PENDING', 'CONFIRM_MATCH')).toBe(false)
  })
})
