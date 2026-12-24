import { createHash } from 'node:crypto'
import request, { type Response } from 'supertest'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { env } from '../../src/config/env'
import { logger } from '../../src/lib/logger'
import { testApp } from '../helpers/app'
import { loginAs } from '../helpers/auth'
import { resetDb, testPrisma } from '../helpers/db'
import { createSession, raceOn, sessionCookie } from './helpers'

const DAY = 24 * 60 * 60 * 1000
// Su id tiene el largo de un uuid, pero Postgres lo rechazaría.
const malformedToken = `${'-'.repeat(36)}.${'x'.repeat(43)}`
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

// Mueve la rotación hacia atrás en vez de esperar.
async function setLastRotation(userId: string, { secondsAgo }: { secondsAgo: number }) {
  const updatedAt = new Date(Date.now() - secondsAgo * 1000)
  await testPrisma.refreshToken.updateMany({ where: { userId }, data: { updatedAt } })
  return updatedAt
}

async function lastRotation(userId: string) {
  const { updatedAt } = await testPrisma.refreshToken.findFirstOrThrow({ where: { userId } })
  return updatedAt
}

function expectUnauthenticated(res: Response) {
  expect(res.status).toBe(401)
  expect(res.body).toEqual({ error: { code: 'UNAUTHENTICATED', message: expect.any(String) } })
  // Otra pestaña puede haber iniciado sesión de nuevo: borrar la cookie la sacaría.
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

  it('repetir el refresh anterior dentro de 10 segundos entrega el mismo sucesor', async () => {
    const { userId, refreshToken } = await createSession()
    const { token } = sessionCookie(await refresh().set('Cookie', cookie(refreshToken)))
    const rotatedAt = await setLastRotation(userId, { secondsAgo: 9 })
    const repeated = await refresh().set('Cookie', cookie(refreshToken))
    expect(repeated.status).toBe(200)
    expect(sessionCookie(repeated).token).toBe(token)
    // Si repetir moviera la fecha, el plazo no terminaría nunca.
    expect(await lastRotation(userId)).toEqual(rotatedAt)
  })

  it('en sus primeros 10 segundos, un refresh no se vuelve a rotar', async () => {
    const { userId, refreshToken } = await createSession()
    const { token } = sessionCookie(await refresh().set('Cookie', cookie(refreshToken)))
    const rotatedAt = await setLastRotation(userId, { secondsAgo: 9 })
    const early = await refresh().set('Cookie', cookie(token))
    expect(early.status).toBe(200)
    expect(sessionCookie(early).token).toBe(token)
    expect(await lastRotation(userId)).toEqual(rotatedAt)
    await setLastRotation(userId, { secondsAgo: 11 })
    const late = await refresh().set('Cookie', cookie(token))
    expect(late.status).toBe(200)
    expect(sessionCookie(late).token).not.toBe(token)
  })

  it('pasados 10 segundos, el refresh anterior da 401 y cierra la sesión', async () => {
    const warn = vi.spyOn(logger, 'warn')
    const { userId, sessionId, refreshToken } = await createSession()
    const { token } = sessionCookie(await refresh().set('Cookie', cookie(refreshToken)))
    await setLastRotation(userId, { secondsAgo: 11 })
    expectUnauthenticated(await refresh().set('Cookie', cookie(refreshToken)))
    // La otra copia llega más tarde: la sesión no revive ni deja un segundo aviso.
    await setLastRotation(userId, { secondsAgo: 11 })
    expectUnauthenticated(await refresh().set('Cookie', cookie(token)))
    // El aviso no lleva el id de la sesión: con él se puede cerrar.
    expect(warn.mock.calls).toEqual([[{ userId }, expect.not.stringContaining(sessionId)]])
  })

  it('al cerrar una sesión por un refresh repetido, las demás del usuario siguen', async () => {
    const phone = await createSession()
    const laptop = await createSession(phone.userId)
    const { token } = sessionCookie(await refresh().set('Cookie', cookie(phone.refreshToken)))
    await setLastRotation(phone.userId, { secondsAgo: 11 })
    expectUnauthenticated(await refresh().set('Cookie', cookie(phone.refreshToken)))
    expectUnauthenticated(await refresh().set('Cookie', cookie(token)))
    expect((await refresh().set('Cookie', cookie(laptop.refreshToken))).status).toBe(200)
  })

  // Es el ladrón que rota seguido para que la última rotación siempre sea reciente.
  it('un refresh de dos rotaciones atrás cierra la sesión aunque se acabe de rotar', async () => {
    const { userId, refreshToken } = await createSession()
    const first = sessionCookie(await refresh().set('Cookie', cookie(refreshToken)))
    await setLastRotation(userId, { secondsAgo: 11 })
    const second = sessionCookie(await refresh().set('Cookie', cookie(first.token)))
    expectUnauthenticated(await refresh().set('Cookie', cookie(refreshToken)))
    expectUnauthenticated(await refresh().set('Cookie', cookie(second.token)))
  })

  it('con el id de una sesión y otro secreto da 401', async () => {
    const { sessionId } = await createSession()
    expectUnauthenticated(await refresh().set('Cookie', cookie(`${sessionId}.${'x'.repeat(43)}`)))
  })

  it('con un id mal escrito da 401 y no cierra ninguna sesión', async () => {
    const { refreshToken } = await createSession()
    expectUnauthenticated(await refresh().set('Cookie', cookie(malformedToken)))
    expect((await refresh().set('Cookie', cookie(refreshToken))).status).toBe(200)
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

  it('un token vencido da 401 y no cuenta como repetido', async () => {
    const warn = vi.spyOn(logger, 'warn')
    const { userId, refreshToken } = await createSession()
    await testPrisma.refreshToken.updateMany({
      where: { userId },
      data: {
        updatedAt: new Date(Date.now() - 31 * DAY),
        expiresAt: new Date(Date.now() - DAY),
      },
    })
    expectUnauthenticated(await refresh().set('Cookie', cookie(refreshToken)))
    expect(warn).not.toHaveBeenCalled()
  })

  it('dos refresh simultáneos con el mismo token reciben el mismo sucesor', async () => {
    const { refreshToken } = await createSession()
    const results = await raceOn('refresh_tokens', [
      refresh().set('Cookie', cookie(refreshToken)),
      refresh().set('Cookie', cookie(refreshToken)),
    ])
    expect(results.map((res) => res.status)).toEqual([200, 200])
    const [first, second] = results.map((res) => sessionCookie(res).token)
    expect(second).toBe(first)
    expect((await refresh().set('Cookie', cookie(first!))).status).toBe(200)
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

  it('sin cookie da 204 y no pide borrarla', async () => {
    const res = await logout()
    expect(res.status).toBe(204)
    // Un formulario de otro sitio llega sin la cookie, pero el navegador obedecería la respuesta.
    expect(res.get('Set-Cookie')).toBeUndefined()
  })

  it('si llegan cookie y body, cierra las dos sesiones', async () => {
    const web = await createSession()
    const mobile = await createSession()
    const res = await logout()
      .set('Cookie', cookie(web.refreshToken))
      .send({ refreshToken: mobile.refreshToken })
    expect(res.status).toBe(204)
    expectUnauthenticated(await refresh().send({ refreshToken: web.refreshToken }))
    expectUnauthenticated(await refresh().send({ refreshToken: mobile.refreshToken }))
  })

  it('con un refresh que ya no sirve da 204', async () => {
    expect((await logout().set('Cookie', cookie('no-existe'))).status).toBe(204)
  })

  it('con el refresh anterior cierra igual la sesión', async () => {
    const { refreshToken } = await createSession()
    const { token } = sessionCookie(await refresh().set('Cookie', cookie(refreshToken)))
    expect((await logout().set('Cookie', cookie(refreshToken))).status).toBe(204)
    expectUnauthenticated(await refresh().set('Cookie', cookie(token)))
    expectUnauthenticated(await refresh().set('Cookie', cookie(refreshToken)))
  })

  it('con un id mal escrito da 204 y no cierra ninguna sesión', async () => {
    const { refreshToken } = await createSession()
    expect((await logout().set('Cookie', cookie(malformedToken))).status).toBe(204)
    expect((await refresh().set('Cookie', cookie(refreshToken))).status).toBe(200)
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
