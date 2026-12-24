import { describe, expect, it } from 'vitest'
import { createLogger, logger as appLogger } from '../../src/lib/logger'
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

  it('un PrismaClientValidationError se registra con su tipo y sin el email de la consulta', async () => {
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
