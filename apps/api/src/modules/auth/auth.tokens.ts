import { createHash, randomBytes } from 'node:crypto'

export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000
export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000

// Son 256 bits al azar, imposibles de adivinar: no hace falta un hash lento como el de las claves.
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function createOpaqueToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString('base64url')
  return { token, tokenHash: hashToken(token) }
}
