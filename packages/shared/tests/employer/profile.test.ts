import { describe, expect, it } from 'vitest'
import { EmployerProfileInputSchema } from '../../src/employer'

function accepts(field: string, value: string) {
  return EmployerProfileInputSchema.safeParse({ companyName: 'Acme', [field]: value }).success
}

describe('EmployerProfileInputSchema', () => {
  it.each([
    ['companyName', 120],
    ['description', 2000],
    ['city', 100],
    ['country', 100],
  ])('%s admite hasta %i caracteres', (field, max) => {
    expect(accepts(field, 'a'.repeat(max))).toBe(true)
    expect(accepts(field, 'a'.repeat(max + 1))).toBe(false)
  })

  it('website admite hasta 300 caracteres', () => {
    const url = 'https://acme.example/'.padEnd(300, 'a')
    expect(accepts('website', url)).toBe(true)
    expect(accepts('website', `${url}a`)).toBe(false)
  })

  it.each(['+56 9 0000 0000', '(72) 200 0000', '+1 (555) 010-0199 000', '90000000'])(
    'acepta el teléfono %s',
    (phone) => {
      expect(accepts('phone', phone)).toBe(true)
    },
  )

  it.each([
    '--------',
    '((((((((',
    '9000000',
    '9 000 000 -',
    '+56 9 0000 0000 000000',
    '56+900000000',
  ])('rechaza el teléfono %s', (phone) => {
    expect(accepts('phone', phone)).toBe(false)
  })
})
