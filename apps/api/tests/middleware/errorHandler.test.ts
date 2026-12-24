import { inspect } from 'node:util'
import request from 'supertest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppError } from '../../src/lib/errors'
import { logger } from '../../src/lib/logger'
import { notFoundHandler } from '../../src/middleware/errorHandler'
import { miniApp } from '../helpers/app'

const failure = new Error('detalle interno')

const app = miniApp((app) => {
  app.post('/eco', (req, res) => {
    res.json(req.body)
  })
  app.get('/falla', () => {
    throw failure
  })
  app.get('/duplicada', () => {
    throw new AppError('APPLICATION_DUPLICATE', { details: { jobOfferId: 'x' } })
  })
  app.get('/con-mensaje', () => {
    throw new AppError('NOT_FOUND', { message: 'Esa oferta ya no existe.' })
  })
  app.get('/interno', () => {
    throw new AppError('INTERNAL', { message: 'detalle interno', details: { sql: 'SELECT' } })
  })
  app.get('/ofertas/:id', (req, res) => {
    res.json(req.params.id)
  })
  app.use(notFoundHandler)
})

describe('errorHandler', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('un AppError sale con su código, estado, mensaje en español y details', async () => {
    const res = await request(app).get('/duplicada')
    expect(res.status).toBe(409)
    expect(res.body).toEqual({
      error: {
        code: 'APPLICATION_DUPLICATE',
        message: 'Ya postulaste a esta oferta.',
        details: { jobOfferId: 'x' },
      },
    })
  })

  it('un AppError puede traer su propio mensaje', async () => {
    const res = await request(app).get('/con-mensaje')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Esa oferta ya no existe.' } })
  })

  it.each(['/falla', '/interno'])('%s da 500 INTERNAL sin el detalle', async (path) => {
    const res = await request(app).get(path)
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: { code: 'INTERNAL', message: expect.any(String) } })
    expect(res.text).not.toContain('detalle interno')
  })

  it('registra el error no controlado con método y ruta, sin la query', async () => {
    const error = vi.spyOn(logger, 'error')
    await request(app).get('/falla?token=secreto')
    expect(error.mock.calls).toEqual([[{ err: failure, method: 'GET', path: '/falla' }]])
  })

  it('un AppError esperable no se registra', async () => {
    const error = vi.spyOn(logger, 'error')
    await request(app).get('/duplicada')
    expect(error).not.toHaveBeenCalled()
  })

  it('un JSON roto da 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/eco').type('json').send('{"email":')
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: expect.any(String) } })
  })

  it('un body demasiado grande da 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .post('/eco')
      .send({ text: 'x'.repeat(200 * 1024) })
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
  })

  it('una URL con % mal formado da 400, no 500', async () => {
    const res = await request(app).get('/ofertas/%E0%A4%A')
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
  })

  it('notFoundHandler da 404 NOT_FOUND', async () => {
    const res = await request(app).get('/nada')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: expect.any(String) } })
  })

  it('si la respuesta ya empezó, corta la conexión sin imprimir el error original', async () => {
    const consoleError = vi.spyOn(console, 'error').mockReturnValue()
    const streaming = miniApp((app) => {
      app.set('env', 'production')
      app.get('/descarga', (_req, res) => {
        res.write('primera parte')
        throw new Error('ana@example.com')
      })
    })
    await expect(request(streaming).get('/descarga')).rejects.toThrow(/aborted/)
    await vi.waitFor(() => expect(consoleError).toHaveBeenCalledWith(expect.any(AppError)))
    expect(inspect(consoleError.mock.calls)).not.toContain('ana@example.com')
  })
})
