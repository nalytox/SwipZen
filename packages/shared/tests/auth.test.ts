import { describe, expect, it } from 'vitest'
import {
  AuthResponseSchema,
  EmailSchema,
  LoginInputSchema,
  PasswordSchema,
  RefreshInputSchema,
  RegisterInputSchema,
  ResetPasswordInputSchema,
} from '../src/common'

describe('auth', () => {
  it('EmailSchema recorta y pasa a minúsculas', () => {
    expect(EmailSchema.parse('  Ana@Example.COM ')).toBe('ana@example.com')
  })

  it('EmailSchema rechaza no-emails y más de 254 caracteres', () => {
    expect(EmailSchema.safeParse('no-es-email').success).toBe(false)
    expect(EmailSchema.safeParse(`${'a'.repeat(250)}@x.cl`).success).toBe(false)
  })

  it('PasswordSchema', () => {
    expect(PasswordSchema.safeParse('abc').success).toBe(false)
    expect(PasswordSchema.safeParse('abcdefgh').success).toBe(false)
    expect(PasswordSchema.safeParse('12345678').success).toBe(false)
    expect(PasswordSchema.safeParse(`a1${'x'.repeat(127)}`).success).toBe(false)
    expect(PasswordSchema.safeParse('Demo1234!').success).toBe(true)
  })

  it('PasswordSchema da mensajes en español', () => {
    const result = PasswordSchema.safeParse('abc')
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toMatch(/contraseña/i)
  })

  it('RegisterInputSchema exige rol válido', () => {
    const ok = { email: 'A@b.cl', password: 'Demo1234!', role: 'CANDIDATE' }
    expect(RegisterInputSchema.parse(ok).email).toBe('a@b.cl')
    expect(RegisterInputSchema.safeParse({ ...ok, role: 'ADMIN' }).success).toBe(false)
  })

  it('LoginInputSchema no impone reglas de contraseña pero exige no vacía', () => {
    expect(LoginInputSchema.safeParse({ email: 'a@b.cl', password: 'x' }).success).toBe(true)
    expect(LoginInputSchema.safeParse({ email: 'a@b.cl', password: '' }).success).toBe(false)
  })

  it('ResetPasswordInputSchema exige token', () => {
    expect(ResetPasswordInputSchema.safeParse({ token: '', password: 'Demo1234!' }).success).toBe(
      false,
    )
  })

  it('RefreshInputSchema acepta body sin token', () => {
    expect(RefreshInputSchema.safeParse({}).success).toBe(true)
  })

  it('AuthResponseSchema', () => {
    const user = { id: '2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69', email: 'a@b.cl', role: 'EMPLOYER' }
    expect(AuthResponseSchema.safeParse({ accessToken: 't', user }).success).toBe(true)
    expect(
      AuthResponseSchema.safeParse({ accessToken: 't', user: { ...user, id: 'x' } }).success,
    ).toBe(false)
  })
})
