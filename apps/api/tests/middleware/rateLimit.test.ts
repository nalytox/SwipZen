import request from 'supertest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createRateLimit } from '../../src/middleware/rateLimit'
import { miniApp } from '../helpers/app'

const MINUTE = 60_000

function limitedApp(limit: number) {
  return miniApp((app) => {
    app.get('/limitada', createRateLimit(limit), (_req, res) => {
      res.sendStatus(204)
    })
  })
}

describe('createRateLimit', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('con límite 2, la tercera petición da 429 con el formato de C-02', async () => {
    const app = limitedApp(2)
    expect((await request(app).get('/limitada')).status).toBe(204)
    expect((await request(app).get('/limitada')).status).toBe(204)
    const res = await request(app).get('/limitada')
    expect(res.status).toBe(429)
    expect(res.body).toEqual({ error: { code: 'RATE_LIMITED', message: expect.any(String) } })
  })

  it('no dice cuántas peticiones quedan', async () => {
    const res = await request(limitedApp(2)).get('/limitada')
    const headers = Object.keys(res.headers)
    expect(headers.filter((name) => name.includes('ratelimit'))).toEqual([])
  })

  it('el límite se levanta a los 15 minutos, no antes', async () => {
    const start = Date.now()
    vi.useFakeTimers({ toFake: ['Date'], now: start })
    const app = limitedApp(1)
    await request(app).get('/limitada')

    vi.setSystemTime(start + 14 * MINUTE)
    expect((await request(app).get('/limitada')).status).toBe(429)
    vi.setSystemTime(start + 15 * MINUTE)
    expect((await request(app).get('/limitada')).status).toBe(204)
  })
})
