import { readFileSync } from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'
import { describe, expect, it } from 'vitest'
import { parseEnv } from '../../src/config/env'

const valid = {
  DATABASE_URL: 'postgresql://u:p@localhost:5432/swipzen',
  WEB_ORIGIN: 'http://localhost:5173',
  JWT_ACCESS_SECRET: 'x'.repeat(32),
  MAIL_TRANSPORT: 'memory',
}

describe('parseEnv', () => {
  it('usa los valores por defecto de lo opcional', () => {
    expect(parseEnv(valid)).toEqual({
      nodeEnv: 'development',
      port: 3000,
      databaseUrl: 'postgresql://u:p@localhost:5432/swipzen',
      webOrigins: ['http://localhost:5173'],
      jwtAccessSecret: 'x'.repeat(32),
      storageDir: path.resolve(import.meta.dirname, '../../storage'),
      mail: { transport: 'memory' },
      authRateLimit: 10,
    })
  })

  it('sin JWT_ACCESS_SECRET lanza y nombra la variable', () => {
    expect(() => parseEnv({ ...valid, JWT_ACCESS_SECRET: undefined })).toThrow(/JWT_ACCESS_SECRET/)
  })

  it('un secreto corto lanza sin mostrar su valor', () => {
    const parse = () => parseEnv({ ...valid, JWT_ACCESS_SECRET: 'secreto-corto' })
    expect(parse).toThrow(/JWT_ACCESS_SECRET/)
    expect(parse).not.toThrow(/secreto-corto/)
  })

  it('MAIL_TRANSPORT=smtp sin SMTP_HOST lanza', () => {
    const smtp = { MAIL_TRANSPORT: 'smtp', SMTP_PORT: '1025', MAIL_FROM: 'no-reply@swipzen.local' }
    expect(() => parseEnv({ ...valid, ...smtp })).toThrow(/SMTP_HOST/)
  })

  it('MAIL_TRANSPORT=smtp completo trae host, puerto y remitente', () => {
    const smtp = {
      MAIL_TRANSPORT: 'smtp',
      SMTP_HOST: 'localhost',
      SMTP_PORT: '1025',
      MAIL_FROM: 'no-reply@swipzen.local',
    }
    expect(parseEnv({ ...valid, ...smtp }).mail).toEqual({
      transport: 'smtp',
      host: 'localhost',
      port: 1025,
      from: 'no-reply@swipzen.local',
    })
  })

  it('WEB_ORIGIN acepta varios separados por coma y los deja como origin', () => {
    const WEB_ORIGIN = 'http://localhost:5173/, https://localhost'
    expect(parseEnv({ ...valid, WEB_ORIGIN }).webOrigins).toEqual([
      'http://localhost:5173',
      'https://localhost',
    ])
  })

  // Su origin sería 'null', y ese es el Origin que manda un iframe aislado desde cualquier sitio.
  it('un WEB_ORIGIN sin http lanza', () => {
    expect(() => parseEnv({ ...valid, WEB_ORIGIN: 'localhost:5173' })).toThrow(/WEB_ORIGIN/)
  })

  describe('.env.example', () => {
    const file = path.resolve(import.meta.dirname, '../../../../.env.example')
    const example = dotenv.parse(readFileSync(file))

    it('sirve tal cual en desarrollo', () => {
      expect(() => parseEnv(example)).not.toThrow()
    })

    it('su secreto es público, así que en producción lanza', () => {
      expect(() => parseEnv({ ...example, NODE_ENV: 'production' })).toThrow(/JWT_ACCESS_SECRET/)
    })
  })
})
