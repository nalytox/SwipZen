import { describe, expect, it } from 'vitest'
import { ApiErrorSchema, ERROR_CODES, ERROR_MESSAGES, ErrorCodeSchema } from '../src/common'

describe('errores', () => {
  it('cada código tiene HTTP 400-599 y mensaje', () => {
    for (const [code, status] of Object.entries(ERROR_CODES)) {
      expect(status).toBeGreaterThanOrEqual(400)
      expect(status).toBeLessThanOrEqual(599)
      expect(ERROR_MESSAGES[code as keyof typeof ERROR_MESSAGES]).toBeTruthy()
    }
  })

  it('coincide con la tabla de C-02', () => {
    expect(Object.keys(ERROR_CODES)).toHaveLength(20)
    expect(ERROR_CODES.VALIDATION_ERROR).toBe(400)
    expect(ERROR_CODES.INVALID_CREDENTIALS).toBe(401)
    expect(ERROR_CODES.ALREADY_REVIEWED).toBe(409)
    expect(ERROR_CODES.FILE_TOO_LARGE).toBe(413)
    expect(ERROR_CODES.UNSUPPORTED_FILE_TYPE).toBe(415)
    expect(ERROR_CODES.RESUME_REQUIRED).toBe(422)
    expect(ERROR_CODES.RATE_LIMITED).toBe(429)
    expect(ERROR_CODES.INTERNAL).toBe(500)
    expect(ErrorCodeSchema.options).toHaveLength(20)
  })

  it('ApiErrorSchema acepta un error válido y rechaza un código inventado', () => {
    expect(ApiErrorSchema.safeParse({ error: { code: 'NOT_FOUND', message: 'x' } }).success).toBe(
      true,
    )
    expect(
      ApiErrorSchema.safeParse({ error: { code: 'NOT_FOUND', message: 'x', details: { a: 1 } } })
        .success,
    ).toBe(true)
    expect(ApiErrorSchema.safeParse({ error: { code: 'NOPE', message: 'x' } }).success).toBe(false)
  })
})
