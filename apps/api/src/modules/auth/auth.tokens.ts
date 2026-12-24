import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { env } from '../../config/env'

export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000
export const REFRESH_GRACE_MS = 10_000
export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000

// Son 256 bits al azar, imposibles de adivinar: no hace falta un hash lento como el de las claves.
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function createOpaqueToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString('base64url')
  return { token, tokenHash: hashToken(token) }
}

// Lleva el id de la sesión para encontrarla también con un token que ya se rotó.
export function createRefreshToken(): { sessionId: string; token: string } {
  const sessionId = randomUUID()
  return { sessionId, token: `${sessionId}.${randomBytes(32).toString('base64url')}` }
}

// Sin id hay que cortar: Prisma ignora un filtro undefined y alcanzaría las sesiones de todos.
export function sessionIdOf(refreshToken: string): string | undefined {
  return z.uuid().safeParse(refreshToken.split('.')[0]).data
}

// Se calcula en vez de sortearse: así una repetición recibe el mismo sin guardarlo en claro.
export function nextRefreshToken(refreshToken: string): string {
  // La misma clave firma los JWT, pero ninguno lleva dos puntos: así esto no sirve de firma.
  const secret = createHmac('sha256', env.jwtAccessSecret)
    .update(`refresh:${refreshToken}`)
    .digest('base64url')
  return `${sessionIdOf(refreshToken)}.${secret}`
}
