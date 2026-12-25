import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { optional, optionalText, requiredText } from '../../src/employer/fields'

function messageOf(result: z.ZodSafeParseResult<unknown>) {
  return result.error?.issues[0]?.message
}

describe('requiredText', () => {
  it('quita los espacios de los bordes', () => {
    expect(requiredText(10).parse('  Acme ')).toBe('Acme')
  })

  it.each([undefined, null, '', '   '])('%j da el mensaje de campo obligatorio', (value) => {
    expect(messageOf(requiredText(10).safeParse(value))).toBe('Este campo es obligatorio.')
  })

  it('acepta el largo máximo y rechaza uno más', () => {
    expect(requiredText(4).safeParse('Acme').success).toBe(true)
    expect(messageOf(requiredText(4).safeParse('Acmes'))).toBe('Usa hasta 4 caracteres.')
  })

  it('rechaza el carácter nulo, que Postgres no guarda', () => {
    expect(requiredText(10).safeParse('a\0b').success).toBe(false)
  })
})

describe('optional', () => {
  it.each([{}, { city: null }, { city: '' }, { city: '  ' }])('%j queda en null', (input) => {
    expect(z.object({ city: optionalText(10) }).parse(input)).toEqual({ city: null })
  })

  it('un valor presente pasa por su esquema', () => {
    const schema = optional(z.int())
    expect(schema.parse(5)).toBe(5)
    expect(schema.safeParse('x').success).toBe(false)
  })
})
