import { afterEach, expect, it, vi } from 'vitest'
import { env } from '../../src/config/env'
import { createRefreshToken, nextRefreshToken } from '../../src/modules/auth/auth.tokens'

afterEach(() => {
  vi.restoreAllMocks()
})

it('el sucesor conserva el id y depende de la clave del servidor', () => {
  const { sessionId, token } = createRefreshToken()
  const next = nextRefreshToken(token)
  expect(next).toMatch(new RegExp(`^${sessionId}\\.[\\w-]{43}$`))
  expect(next).not.toBe(token)
  expect(nextRefreshToken(token)).toBe(next)
  vi.spyOn(env, 'jwtAccessSecret', 'get').mockReturnValue('otra-clave-solo-para-este-test-123')
  expect(nextRefreshToken(token)).not.toBe(next)
})
