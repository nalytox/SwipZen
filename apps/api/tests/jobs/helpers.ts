import { expect, vi } from 'vitest'
import type { Prisma } from '../../src/generated/prisma/client'
import { loginAs } from '../helpers/auth'
import { testPrisma } from '../helpers/db'
import { createJobOffer } from '../helpers/factories'

export const PUBLISHED_AT = new Date('2026-01-15T12:00:00.000Z')

// La fábrica común crea la oferta ACTIVE; cada test pide aquí lo que necesita distinto.
export async function createOwnJob(changes: Prisma.JobOfferUncheckedUpdateInput = {}) {
  const { userId, headers, profileId } = await loginAs('EMPLOYER')
  const { id } = await createJobOffer(profileId)
  const job = await testPrisma.jobOffer.update({
    where: { id },
    data: { publishedAt: PUBLISHED_AT, ...changes },
  })
  return { userId, headers, job }
}

export function storedJob(id: string) {
  return testPrisma.jobOffer.findUnique({ where: { id } })
}

// Confirma lo que hizo hold recién cuando todas las llamadas esperan un bloqueo: así se cruzan siempre.
export async function raceWhile<T>(
  hold: (tx: Prisma.TransactionClient) => Promise<unknown>,
  calls: PromiseLike<T>[],
): Promise<T[]> {
  const { results } = await testPrisma.$transaction(async (tx) => {
    await hold(tx)
    const results = Promise.all(calls)
    await vi.waitFor(async () => {
      // Fuera de tx, donde pg_stat_activity quedaría fija en su primera lectura.
      const waiting = await testPrisma.$queryRaw`
        SELECT pid FROM pg_stat_activity
        WHERE datname = current_database() AND wait_event_type = 'Lock'`
      expect(waiting).toHaveLength(calls.length)
    }, 3000)
    return { results }
  })
  return results
}
