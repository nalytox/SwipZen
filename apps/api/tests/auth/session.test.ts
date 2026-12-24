import { createHash } from 'node:crypto'
import request, { type Response } from 'supertest'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { env } from '../../src/config/env'
import { testApp } from '../helpers/app'
import { loginAs } from '../helpers/auth'
import { resetDb, testPrisma } from '../helpers/db'
import { createSession, raceOn, sessionCookie } from './helpers'

const DAY = 24 * 60 * 60 * 1000
const app = testApp()

function refresh() {
  return request(app).post('/api/v1/auth/refresh')
}

function logout() {
  return request(app).post('/api/v1/auth/logout')
}

function cookie(refreshToken: string) {
  return `swipzen_refresh=${refreshToken}`
}

function expectUnauthenticated(res: Response) {
  expect(res.status).toBe(401)
  expect(res.body).toEqual({ error: { code: 'UNAUTHENTICATED', message: expect.any(String) } })
  // Si el 401 borrara la cookie, la pestaña que perdió la carrera cerraría la sesión de la otra.
  expect(res.get('Set-Cookie')).toBeUndefined()
}

beforeAll(async () => {
  await resetDb()
})

describe('POST /auth/refresh', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('por cookie responde la sesión, y la cookie nueva sirve', async () => {
    const { userId, refreshToken } = await createSession()
    const res = await refresh().set('Cookie', cookie(refreshToken))
    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      accessToken: expect.any(String),
      user: { id: userId, email: expect.any(String), role: 'CANDIDATE' },
    })
    const next = await refresh().set('Cookie', cookie(sessionCookie(res).token))
    expect(next.status).toBe(200)
  })

  it('por body responde en el body y sin cookie, y el token nuevo sirve', async () => {
    const { userId, refreshToken } = await createSession()
    const res = await refresh().send({ refreshToken })
    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
      user: { id: userId, email: expect.any(String), role: 'CANDIDATE' },
    })
    expect(res.get('Set-Cookie')).toBeUndefined()
    const next = await refresh().send({ refreshToken: res.body.refreshToken })
    expect(next.status).toBe(200)
  })

  it('al rotar, el refresh anterior deja de servir', async () => {
    const { refreshToken } = await createSession()
    expect((await refresh().set('Cookie', cookie(refreshToken))).status).toBe(200)
    expectUnauthenticated(await refresh().set('Cookie', cookie(refreshToken)))
  })

  it('si llegan los dos manda el body, y el de la cookie sigue vigente', async () => {
    const web = await createSession()
    const mobile = await createSession()
    const res = await refresh()
      .set('Cookie', cookie(web.refreshToken))
      .send({ refreshToken: mobile.refreshToken })
    expect(res.body.user.id).toBe(mobile.userId)
    expect(res.body.refreshToken).toEqual(expect.any(String))
    expect(res.get('Set-Cookie')).toBeUndefined()
    expect((await refresh().set('Cookie', cookie(web.refreshToken))).status).toBe(200)
  })

  it('X-Client: mobile no saca al body el refresh que llegó por cookie', async () => {
    const { refreshToken } = await createSession()
    const res = await refresh().set('Cookie', cookie(refreshToken)).set('X-Client', 'mobile')
    expect(res.status).toBe(200)
    expect(res.body).not.toHaveProperty('refreshToken')
    expect(sessionCookie(res).token).not.toBe('')
  })

  it('sin cookie ni body da 401 y no 400', async () => {
    expectUnauthenticated(await refresh())
  })

  it('un token que no existe da 401', async () => {
    expectUnauthenticated(await refresh().set('Cookie', cookie('no-existe')))
  })

  it('una cookie que no es texto da 401 y no 500', async () => {
    expectUnauthenticated(await refresh().set('Cookie', cookie('j:{"a":1}')))
  })

  it('un token vencido da 401', async () => {
    const { userId, refreshToken } = await createSession()
    await testPrisma.refreshToken.updateMany({
      where: { userId },
      data: { expiresAt: new Date(Date.now() - 1000) },
    })
    expectUnauthenticated(await refresh().set('Cookie', cookie(refreshToken)))
  })

  it('dos refresh simultáneos con el mismo token: uno gana y el otro recibe 401', async () => {
    const { refreshToken } = await createSession()
    const results = await raceOn('refresh_tokens', [
      refresh().set('Cookie', cookie(refreshToken)),
      refresh().set('Cookie', cookie(refreshToken)),
    ])
    const [winner, loser] = results.sort((a, b) => a.status - b.status)
    expect(winner!.status).toBe(200)
    expectUnauthenticated(loser!)
    expect((await refresh().set('Cookie', cookie(sessionCookie(winner!).token))).status).toBe(200)
  })

  it('cada rotación renueva los 30 días', async () => {
    const { userId, refreshToken } = await createSession()
    const before = Date.now()
    await refresh().send({ refreshToken })
    const { expiresAt } = await testPrisma.refreshToken.findFirstOrThrow({ where: { userId } })
    expect(expiresAt.getTime()).toBeGreaterThanOrEqual(before + 30 * DAY)
    expect(expiresAt.getTime()).toBeLessThanOrEqual(Date.now() + 30 * DAY)
  })

  it('en la base queda el sha256 del token, no el token', async () => {
    const { userId, refreshToken } = await createSession()
    const res = await refresh().send({ refreshToken })
    const rows = await testPrisma.refreshToken.findMany({ where: { userId } })
    const sha256 = createHash('sha256').update(res.body.refreshToken).digest('hex')
    expect(rows.map((row) => row.tokenHash)).toEqual([sha256])
  })

  it('en producción la cookie va con Secure', async () => {
    vi.spyOn(env, 'nodeEnv', 'get').mockReturnValue('production')
    const { refreshToken } = await createSession()
    const res = await refresh().set('Cookie', cookie(refreshToken))
    expect(sessionCookie(res).attributes).toContain('Secure')
  })
})

describe('POST /auth/logout', () => {
  it('por cookie da 204, borra la cookie y ese refresh deja de servir', async () => {
    const { refreshToken } = await createSession()
    const res = await logout().set('Cookie', cookie(refreshToken))
    expect(res.status).toBe(204)
    const { token, attributes } = sessionCookie(res)
    expect(token).toBe('')
    // El navegador solo borra la cookie si coincide el Path con que se creó.
    expect(attributes).toEqual(
      expect.arrayContaining(['Path=/api/v1/auth', 'Expires=Thu, 01 Jan 1970 00:00:00 GMT']),
    )
    expectUnauthenticated(await refresh().set('Cookie', cookie(refreshToken)))
  })

  it('por body da 204 y ese refresh deja de servir', async () => {
    const { refreshToken } = await createSession()
    expect((await logout().send({ refreshToken })).status).toBe(204)
    expectUnauthenticated(await refresh().send({ refreshToken }))
  })

  it('no cierra las demás sesiones del usuario', async () => {
    const phone = await createSession()
    const laptop = await createSession(phone.userId)
    await logout().send({ refreshToken: phone.refreshToken })
    expect((await refresh().send({ refreshToken: laptop.refreshToken })).status).toBe(200)
  })

  it('sin sesión da 204', async () => {
    expect((await logout()).status).toBe(204)
  })

  it('con un refresh que ya no sirve da 204', async () => {
    expect((await logout().set('Cookie', cookie('no-existe'))).status).toBe(204)
  })
})

describe('GET /auth/me', () => {
  function me(headers: { Authorization?: string } = {}) {
    return request(app).get('/api/v1/auth/me').set(headers)
  }

  it('responde el usuario sin envolver', async () => {
    const { userId, headers } = await loginAs('EMPLOYER')
    const { email } = await testPrisma.user.findUniqueOrThrow({ where: { id: userId } })
    const res = await me(headers)
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ id: userId, email, role: 'EMPLOYER' })
  })

  it('sin token da 401', async () => {
    expectUnauthenticated(await me())
  })

  it('con el token de una cuenta borrada da 401', async () => {
    const { userId, headers } = await loginAs('CANDIDATE')
    await testPrisma.user.delete({ where: { id: userId } })
    expectUnauthenticated(await me(headers))
  })
})
