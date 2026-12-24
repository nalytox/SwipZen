import type { Express } from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { testApp } from '../helpers/app'

// Sin body ni sesión: los 400 y 401 también cuentan, y no pasan por argon2.
function post(app: Express, path: string) {
  return request(app).post(`/api/v1/auth/${path}`)
}

function me(app: Express) {
  return request(app).get('/api/v1/auth/me')
}

describe('límite de intentos en /auth', () => {
  it('el intento 11 de login da 429', async () => {
    const app = testApp({ authRateLimit: 10 })
    for (let attempt = 1; attempt <= 10; attempt++) {
      expect((await post(app, 'login')).status).toBe(400)
    }
    const res = await post(app, 'login')
    expect(res.status).toBe(429)
    expect(res.body).toEqual({ error: { code: 'RATE_LIMITED', message: expect.any(String) } })
  })

  it('login, registro, pedir y restablecer contraseña llevan cada uno su cuenta', async () => {
    const app = testApp({ authRateLimit: 1 })
    for (const path of ['login', 'register', 'forgot-password', 'reset-password']) {
      expect((await post(app, path)).status).toBe(400)
      expect((await post(app, path)).status).toBe(429)
    }
  })

  it('agotado el login, refresh sigue respondiendo', async () => {
    const app = testApp({ authRateLimit: 1 })
    await post(app, 'login')
    expect((await post(app, 'login')).status).toBe(429)
    expect((await post(app, 'refresh')).status).toBe(401)
  })

  it('refresh, logout y me comparten un límite 30 veces mayor', async () => {
    const app = testApp({ authRateLimit: 1 })
    for (let round = 1; round <= 10; round++) {
      expect((await post(app, 'refresh')).status).toBe(401)
      expect((await post(app, 'logout')).status).toBe(204)
      expect((await me(app)).status).toBe(401)
    }
    expect((await post(app, 'refresh')).status).toBe(429)
    expect((await post(app, 'logout')).status).toBe(429)
    expect((await me(app)).status).toBe(429)
  })
})
