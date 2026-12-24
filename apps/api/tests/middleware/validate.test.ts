import { ForgotPasswordInputSchema, RefreshInputSchema } from '@swipzen/shared/common'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { idParams, validate } from '../../src/middleware/validate'
import { miniApp } from '../helpers/app'

const PageQuerySchema = z.object({ page: z.coerce.number().int().positive() })
const AnswersInputSchema = z.object({ answers: z.array(z.object({ answer: z.boolean() })) })

const app = miniApp((app) => {
  app.post('/email', validate({ body: ForgotPasswordInputSchema }), (req, res) => {
    res.json(req.body)
  })
  app.post('/opcional', validate({ body: RefreshInputSchema }), (req, res) => {
    res.json(req.body)
  })
  app.post('/respuestas', validate({ body: AnswersInputSchema }), (req, res) => {
    res.json(req.body)
  })
  app.get('/lista', validate({ query: PageQuerySchema }), (_req, res) => {
    res.json(res.locals.query)
  })
  app.put(
    '/ofertas/:id',
    validate({ params: idParams, body: ForgotPasswordInputSchema }),
    (_req, res) => {
      res.sendStatus(204)
    },
  )
})

describe('validate', () => {
  it('un body inválido da 400 con el campo que falló y sin el valor recibido', async () => {
    const res = await request(app).post('/email').send({ email: 'no-es-un-correo' })
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(res.body.error.details).toEqual([{ path: 'email', message: expect.any(String) }])
    expect(res.text).not.toContain('no-es-un-correo')
  })

  it('los mensajes de details salen en español', async () => {
    const res = await request(app).post('/email').send({})
    expect(res.body.error.details[0].message).toMatch(/se esperaba texto/)
  })

  it('el path de un campo anidado va unido con puntos', async () => {
    const res = await request(app)
      .post('/respuestas')
      .send({ answers: [{ answer: true }, { answer: 'sí' }] })
    expect(res.body.error.details[0].path).toBe('answers.1.answer')
  })

  it('el body validado reemplaza al recibido', async () => {
    const res = await request(app)
      .post('/email')
      .send({ email: ' Ana@Example.COM ', role: 'ADMIN' })
    expect(res.body).toEqual({ email: 'ana@example.com' })
  })

  it('sin body pasa si todos los campos son opcionales', async () => {
    const res = await request(app).post('/opcional')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({})
  })

  it('la query validada queda en res.locals.query con sus tipos', async () => {
    const res = await request(app).get('/lista?page=2')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ page: 2 })
  })

  it('una query inválida da 400 con el campo que falló', async () => {
    const res = await request(app).get('/lista?page=dos')
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(res.body.error.details[0].path).toBe('page')
  })

  it('un id que no es uuid da 404, aunque el body también esté mal', async () => {
    const res = await request(app).put('/ofertas/123').send({})
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })

  it('un id uuid sigue a la ruta', async () => {
    const res = await request(app)
      .put('/ofertas/2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69')
      .send({ email: 'ana@example.com' })
    expect(res.status).toBe(204)
  })
})
