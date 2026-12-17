import type { ApplicationStatus } from './enums'

export const APPLICATION_TRANSITIONS = {
  ACCEPT: { from: ['PENDING'], to: 'ACCEPTED', actor: 'EMPLOYER' },
  REJECT: { from: ['PENDING'], to: 'REJECTED', actor: 'EMPLOYER' },
  WITHDRAW: { from: ['PENDING', 'ACCEPTED'], to: 'WITHDRAWN', actor: 'CANDIDATE' },
  CONFIRM_MATCH: { from: ['ACCEPTED'], to: 'MATCH', actor: 'CANDIDATE' },
} as const

export type ApplicationTransition = keyof typeof APPLICATION_TRANSITIONS

export function canTransition(
  status: ApplicationStatus,
  transition: ApplicationTransition,
): boolean {
  return (APPLICATION_TRANSITIONS[transition].from as readonly ApplicationStatus[]).includes(status)
}
