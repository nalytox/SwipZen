import { randomUUID } from 'node:crypto'
import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'
import { env } from '../../src/config/env'
import { signAccessToken } from '../../src/lib/jwt'
import { currentUser, optionalAuth, requireAuth, requireRole } from '../../src/middleware/auth'
import { miniApp } from '../helpers/app'
import { loginAs } from '../helpers/auth'

const MINUTE = 60_000

const showUser: RequestHandler = (req, res) => {
  res.json({ user: req.user ?? null })
}

const app = miniApp((app) => {
  app.get('/empresa', requireRole('EMPLOYER'), showUser)
  app.get('/sesion', requireAuth, showUser)
  app.get('/abierta', optionalAuth, showUser)
  app.get('/actual', optionalAuth, (req, res) => {
    res.json(currentUser(req))
  })
})

function bearer(token: string) {
  return { Authorization: `Bearer ${token}` }
}

function signedMinutesAgo(minutes: number): string {
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() - minutes * MINUTE })
  const token = signAccessToken({ id: randomUUID(), role: 'EMPLOYER' })
  vi.useRealTimers()
  return token
}

const claims = { role: 'EMPLOYER' }
const secret = env.jwtAccessSecret
const subject = randomUUID()
const valid = signAccessToken({ id: subject, role: 'EMPLOYER' })
const unsigned = jwt.sign(claims, null, { subject, algorithm: 'none' })
const rejected: [string, { Authorization?: string }][] = [
  ['sin token', {}],
  ['con un esquema que no es Bearer', { Authorization: `Basic ${valid}` }],
  ['con un token que no es JWT', bearer('cualquier-cosa')],
  ['con token vencido', bearer(signedMinutesAgo(15))],
  ['firmado con otro secreto', bearer(jwt.sign(claims, 'x'.repeat(32), { subject }))],
  ['con alg none', bearer(unsigned)],
  ['firmado con otro algoritmo', bearer(jwt.sign(claims, secret, { subject, algorithm: 'HS512' }))],
  ['con un rol que no existe', bearer(jwt.sign({ role: 'ADMIN' }, secret, { subject }))],
  ['sin usuario', bearer(jwt.sign(claims, secret))],
]

describe('requireRole', () => {
  it('un EMPLOYER pasa y ve su id y su rol', async () => {
    const { userId, headers } = await loginAs('EMPLOYER')
    const res = await request(app).get('/empresa').set(headers)
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ user: { id: userId, role: 'EMPLOYER' } })
  })

  it('un CANDIDATE recibe 403 en una ruta de EMPLOYER', async () => {
    const { headers } = await loginAs('CANDIDATE')
    const res = await request(app).get('/empresa').set(headers)
    expect(res.status).toBe(403)
    expect(res.body.error.code).toBe('FORBIDDEN')
  })

  it.each(rejected)('%s da 401', async (_case, headers) => {
    const res = await request(app).get('/empresa').set(headers)
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHENTICATED')
  })
})

describe('requireAuth', () => {
  it.each(['CANDIDATE', 'EMPLOYER'] as const)('un %s pasa', async (role) => {
    const { userId, headers } = await loginAs(role)
    const res = await request(app).get('/sesion').set(headers)
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ user: { id: userId, role } })
  })

  it('sin token da 401', async () => {
    const res = await request(app).get('/sesion')
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHENTICATED')
  })

  it('el token sigue sirviendo a los 14 minutos', async () => {
    const headers = bearer(signedMinutesAgo(14))
    const res = await request(app).get('/sesion').set(headers)
    expect(res.status).toBe(200)
  })
})

describe('optionalAuth', () => {
  it('con un token válido deja el usuario en req.user', async () => {
    const { userId, headers } = await loginAs('CANDIDATE')
    const res = await request(app).get('/abierta').set(headers)
    expect(res.body).toEqual({ user: { id: userId, role: 'CANDIDATE' } })
  })

  it.each(rejected)('%s sigue sin req.user', async (_case, headers) => {
    const res = await request(app).get('/abierta').set(headers)
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ user: null })
  })
})

describe('currentUser', () => {
  it('devuelve el usuario de la sesión', async () => {
    const { userId, headers } = await loginAs('CANDIDATE')
    const res = await request(app).get('/actual').set(headers)
    expect(res.body).toEqual({ id: userId, role: 'CANDIDATE' })
  })

  it('sin sesión responde 401', async () => {
    const res = await request(app).get('/actual')
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHENTICATED')
  })
})
