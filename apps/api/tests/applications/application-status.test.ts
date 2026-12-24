import type { ApplicationStatus, ApplicationTransition } from '@swipzen/shared/common'
import { describe, expect, it, vi } from 'vitest'
import { applyTransition } from '../../src/modules/applications/application-status'
import { testPrisma } from '../helpers/db'
import {
  createApplication,
  createCandidate,
  createEmployer,
  createJobOffer,
  createResume,
} from '../helpers/factories'

async function applicationIn(status: ApplicationStatus) {
  const candidate = await createCandidate()
  const employer = await createEmployer()
  const job = await createJobOffer(employer.id)
  const resume = await createResume(candidate.id, { isCurrent: true })
  return createApplication({
    candidateId: candidate.id,
    jobOfferId: job.id,
    resumeId: resume.id,
    status,
  })
}

function apply(id: string, transition: ApplicationTransition) {
  return testPrisma.$transaction((tx) => applyTransition(tx, id, transition))
}

function stored(id: string) {
  return testPrisma.application.findUniqueOrThrow({ where: { id } })
}

describe('applyTransition', () => {
  it.each<[ApplicationTransition, ApplicationStatus, ApplicationStatus]>([
    ['ACCEPT', 'PENDING', 'ACCEPTED'],
    ['REJECT', 'PENDING', 'REJECTED'],
    ['WITHDRAW', 'PENDING', 'WITHDRAWN'],
    ['WITHDRAW', 'ACCEPTED', 'WITHDRAWN'],
    ['CONFIRM_MATCH', 'ACCEPTED', 'MATCH'],
  ])('%s desde %s la deja en %s y la devuelve', async (transition, from, to) => {
    const { id } = await applicationIn(from)
    const result = await apply(id, transition)
    expect(result.status).toBe(to)
    expect(result).toEqual(await stored(id))
  })

  it.each<[ApplicationTransition, ApplicationStatus]>([
    ['ACCEPT', 'ACCEPTED'],
    ['ACCEPT', 'REJECTED'],
    ['ACCEPT', 'WITHDRAWN'],
    ['ACCEPT', 'MATCH'],
    ['REJECT', 'ACCEPTED'],
    ['REJECT', 'REJECTED'],
    ['REJECT', 'WITHDRAWN'],
    ['REJECT', 'MATCH'],
    ['WITHDRAW', 'REJECTED'],
    ['WITHDRAW', 'WITHDRAWN'],
    ['WITHDRAW', 'MATCH'],
    ['CONFIRM_MATCH', 'PENDING'],
    ['CONFIRM_MATCH', 'REJECTED'],
    ['CONFIRM_MATCH', 'WITHDRAWN'],
    ['CONFIRM_MATCH', 'MATCH'],
  ])('%s desde %s da INVALID_TRANSITION y no cambia nada', async (transition, from) => {
    const application = await applicationIn(from)
    // El error no sale de la transacción: un rollback taparía un cambio indebido.
    await testPrisma.$transaction(async (tx) => {
      await expect(applyTransition(tx, application.id, transition)).rejects.toMatchObject({
        code: 'INVALID_TRANSITION',
      })
    })
    expect(await stored(application.id)).toEqual(application)
  })

  it.each<ApplicationTransition>(['ACCEPT', 'REJECT'])('%s fija decidedAt', async (transition) => {
    const { id } = await applicationIn('PENDING')
    const before = Date.now()
    const decidedAt = (await apply(id, transition)).decidedAt?.getTime()
    expect(decidedAt).toBeGreaterThanOrEqual(before)
    expect(decidedAt).toBeLessThanOrEqual(Date.now())
  })

  it.each<ApplicationTransition>(['WITHDRAW', 'CONFIRM_MATCH'])(
    '%s conserva la fecha en que se aceptó',
    async (transition) => {
      const { id } = await applicationIn('ACCEPTED')
      const decidedAt = new Date('2026-01-15T12:00:00Z')
      await testPrisma.application.update({ where: { id }, data: { decidedAt } })
      expect((await apply(id, transition)).decidedAt).toEqual(decidedAt)
    },
  )

  it('WITHDRAW desde PENDING deja decidedAt vacío', async () => {
    const { id } = await applicationIn('PENDING')
    expect((await apply(id, 'WITHDRAW')).decidedAt).toBeNull()
  })

  it('de dos transiciones simultáneas gana una sola', async () => {
    const { id } = await applicationIn('PENDING')
    let second: Promise<unknown> | undefined
    await testPrisma.$transaction(async (tx) => {
      await applyTransition(tx, id, 'ACCEPT')
      second = apply(id, 'REJECT').catch((error: unknown) => error)
      // Sin esperar a que la segunda quede bloqueada, casi siempre correrían una tras otra.
      await vi.waitFor(async () => {
        const blocked = await testPrisma.$queryRaw`
          SELECT pid FROM pg_stat_activity
          WHERE datname = current_database() AND wait_event_type = 'Lock'`
        expect(blocked).toHaveLength(1)
      }, 3000)
    })
    expect(await second).toMatchObject({ code: 'INVALID_TRANSITION' })
    expect((await stored(id)).status).toBe('ACCEPTED')
  })
})
