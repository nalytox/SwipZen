import type { Response } from 'supertest'
import { expect, vi } from 'vitest'
import { createOpaqueToken } from '../../src/modules/auth/auth.tokens'
import { testPrisma } from '../helpers/db'
import { createCandidate } from '../helpers/factories'

const HOUR = 60 * 60 * 1000

// Directo en la base: pasar por el login real calcularía argon2 en cada test.
export async function createSession(ownerId?: string) {
  const userId = ownerId ?? (await createCandidate()).userId
  const { token, tokenHash } = createOpaqueToken()
  await testPrisma.refreshToken.create({
    data: { userId, tokenHash, expiresAt: new Date(Date.now() + HOUR) },
  })
  return { userId, refreshToken: token }
}

export function sessionCookie(res: Response) {
  const [cookie = ''] = [res.get('Set-Cookie') ?? []].flat()
  const [pair = '', ...attributes] = cookie.split('; ')
  return { token: pair.replace('swipzen_refresh=', ''), attributes }
}

// Frena las escrituras en la tabla hasta que todas las llamadas esperan: así la carrera ocurre siempre.
export async function raceOn<T>(table: string, calls: PromiseLike<T>[]): Promise<T[]> {
  const { results } = await testPrisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`LOCK TABLE ${table} IN SHARE MODE`)
    const results = Promise.all(calls)
    await vi.waitFor(async () => {
      const waiting = await tx.$queryRaw`
        SELECT 1 FROM pg_locks WHERE relation = ${table}::regclass AND NOT granted`
      expect(waiting).toHaveLength(calls.length)
    })
    return { results }
  })
  return results
}
