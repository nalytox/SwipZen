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
