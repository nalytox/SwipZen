import { z } from 'zod'

const REQUIRED = 'Este campo es obligatorio.'

function text(max: number) {
  return (
    z
      .string(REQUIRED)
      .trim()
      .max(max, `Usa hasta ${max} caracteres.`)
      // Postgres no guarda el carácter nulo: sin esto la API respondería 500.
      .refine(
        (value) => !value.includes('\0'),
        'El texto tiene un carácter que no se puede guardar.',
      )
  )
}

export function requiredText(max: number) {
  return text(max).min(1, REQUIRED)
}

// Un campo que se deja vacío llega como '' desde un formulario. Se guarda como null, igual que si no viene.
export function optional<T extends z.ZodType>(schema: T) {
  return z.preprocess(
    (value) =>
      value === undefined || (typeof value === 'string' && value.trim() === '') ? null : value,
    schema.nullable(),
  )
}

export function optionalText(max: number) {
  return optional(text(max))
}
