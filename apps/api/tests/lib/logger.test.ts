import { parse } from 'node:querystring'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createLogger, logger as appLogger } from '../../src/lib/logger'
import { miniApp } from '../helpers/app'
import { testPrisma } from '../helpers/db'

function captureLogger() {
  const lines: string[] = []
  const logger = createLogger({ destination: { write: (line) => void lines.push(line) } })
  return { logger, lines }
}

const PERSONAL_FIELDS = [
  'email',
  'contactEmail',
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'cookie',
  'cookies',
  'set-cookie',
  'phone',
  'firstName',
  'lastName',
  'coverLetter',
  'originalName',
]

describe('logger', () => {
  it('oculta los datos personales en la raíz y dentro de otros objetos', () => {
    const { logger, lines } = captureLogger()
    logger.info({
      email: 'ana@example.com',
      a: { password: 'Demo1234!' },
      b: { c: { phone: '+56 9 0000 0000' } },
    })
    expect(JSON.parse(lines[0]!)).toMatchObject({
      email: '[oculto]',
      a: { password: '[oculto]' },
      b: { c: { phone: '[oculto]' } },
    })
  })

  it.each(PERSONAL_FIELDS)('oculta %s en la raíz y hasta tres niveles', (field) => {
    const { logger, lines } = captureLogger()
    const data = { [field]: 'dato' }
    logger.info({ ...data, a: { ...data, b: { ...data, c: data } } })
    expect(lines[0]).not.toContain('dato')
    expect(lines[0]!.match(/\[oculto\]/g)).toHaveLength(4)
  })

  it('un Buffer, una URL, una fecha o un error salen intactos y no la hacen lanzar', () => {
    const { logger, lines } = captureLogger()
    logger.info({
      a: {
        data: Buffer.from('ab'),
        url: new URL('http://localhost/x'),
        at: new Date(0),
        error: new Error('x'),
      },
    })
    expect(JSON.parse(lines[0]!).a).toEqual({
      data: { type: 'Buffer', data: [97, 98] },
      url: 'http://localhost/x',
      at: '1970-01-01T00:00:00.000Z',
      error: {},
    })
  })

  it('de un archivo subido con multer no escribe el nombre ni el contenido', () => {
    const { logger, lines } = captureLogger()
    const file = {
      originalname: 'CV Ana Pérez.pdf',
      mimetype: 'application/pdf',
      buffer: Buffer.from('contenido'),
      size: 9,
    }
    logger.info({ file })
    expect(JSON.parse(lines[0]!).file).toEqual({
      originalname: '[oculto]',
      mimetype: 'application/pdf',
      buffer: '[oculto]',
      size: 9,
    })
  })

  it('oculta también dentro de arreglos, sin tocar el objeto original', () => {
    const { logger, lines } = captureLogger()
    const users = [{ email: 'ana@example.com', role: 'CANDIDATE' }]
    logger.info({ users })
    expect(JSON.parse(lines[0]!).users).toEqual([{ email: '[oculto]', role: 'CANDIDATE' }])
    expect(users).toEqual([{ email: 'ana@example.com', role: 'CANDIDATE' }])
  })

  it('oculta también en un objeto sin prototipo, como req.query', () => {
    const { logger, lines } = captureLogger()
    logger.info({ query: parse('token=secreto&page=2') })
    expect(JSON.parse(lines[0]!).query).toEqual({ token: '[oculto]', page: '2' })
  })

  it('cinco niveles adentro oculta lo personal y deja el resto', () => {
    const { logger, lines } = captureLogger()
    logger.info({ a: { b: { c: { d: { e: { email: 'ana@example.com', id: 7 } } } } } })
    expect(JSON.parse(lines[0]!).a.b.c.d.e).toEqual({ email: '[oculto]', id: 7 })
  })

  it('un ciclo se corta sin dejar datos personales', () => {
    const { logger, lines } = captureLogger()
    const user: Record<string, unknown> = { email: 'ana@example.com' }
    user.self = user
    logger.info({ user })
    expect(lines[0]).not.toContain('ana@example.com')
  })

  it('lo que está demasiado anidado sale oculto, no en claro', () => {
    const { logger, lines } = captureLogger()
    let data: object = { email: 'ana@example.com' }
    for (let level = 0; level < 30; level++) data = { data }
    logger.info(data)
    expect(lines[0]).not.toContain('ana@example.com')
  })

  it('oculta también en los datos de un child', () => {
    const { logger, lines } = captureLogger()
    logger.child({ email: 'ana@example.com' }).info('hola')
    expect(JSON.parse(lines[0]!)).toMatchObject({ email: '[oculto]', msg: 'hola' })
  })

  it('un objeto dentro del mensaje se oculta igual y tampoco la hace lanzar', () => {
    const { logger, lines } = captureLogger()
    logger.info('usuario %o', { profile: { email: 'ana@example.com' } })
    logger.info('enlace %o', new URL('http://localhost/x'))
    expect(JSON.parse(lines[0]!).msg).toBe('usuario {"profile":{"email":"[oculto]"}}')
    expect(JSON.parse(lines[1]!).msg).toBe('enlace "http://localhost/x"')
  })

  it('de una petición deja solo método y ruta, y de una respuesta solo el estado', async () => {
    const { logger, lines } = captureLogger()
    const app = miniApp((app) => {
      app.post('/sesion', (req, res) => {
        res.cookie('swipzen_refresh', 'secreto').status(201).end()
        logger.info({ req, res })
        logger.info(req)
        logger.info(res)
      })
    })
    await request(app)
      .post('/sesion?token=secreto')
      .set({ Authorization: 'Bearer secreto', Cookie: 'swipzen_refresh=secreto' })
      .send({ password: 'secreto' })
    const [both, onlyReq, onlyRes] = lines.map((line) => JSON.parse(line))
    expect(both.req).toEqual({ method: 'POST', path: '/sesion' })
    expect(both.res).toEqual({ statusCode: 201 })
    expect(onlyReq.req).toEqual({ method: 'POST', path: '/sesion' })
    expect(onlyRes.res).toEqual({ statusCode: 201 })
    expect(lines.join()).not.toContain('secreto')
  })

  it('de un error deja tipo, código, mensaje y solo las líneas at del stack', () => {
    const { logger, lines } = captureLogger()
    const err = Object.assign(new TypeError('falla\ncon dos líneas'), {
      code: 'E_X',
      extra: 'no va',
    })
    logger.error({ err }, 'contexto')
    const line = JSON.parse(lines[0]!)
    expect(line.msg).toBe('contexto')
    expect(line.err).toEqual({
      type: 'TypeError',
      code: 'E_X',
      message: 'falla\ncon dos líneas',
      stack: expect.stringMatching(/^( {4}at .+\n)* {4}at .+$/),
    })
  })

  it('un PrismaClientValidationError se registra con su tipo y sin el email', async () => {
    const email = 'ana.perez@example.com'
    const err = await testPrisma.user
      .create({ data: { email, passwordHash: 'hash', role: 'NOPE' as never } })
      .catch((error: unknown) => error)
    expect(String(err)).toContain(email)

    const { logger, lines } = captureLogger()
    logger.error({ err })
    logger.error(err)
    logger.error({ err }, 'contexto')
    expect(lines).toHaveLength(3)
    for (const line of lines) {
      expect(line).not.toContain(email)
      expect(JSON.parse(line).err.type).toBe('PrismaClientValidationError')
    }
  })

  it('en los tests no escribe nada', () => {
    expect(appLogger.level).toBe('silent')
  })
})
