import { describe, expect, it } from 'vitest'
import { JobCategorySchema } from '../src/common'

describe('JobCategorySchema (D-025)', () => {
  // Escrita a mano: cambiar un nombre deja sin categoría a las filas que ya lo guardaron.
  it('acepta exactamente la lista acordada', () => {
    expect(JobCategorySchema.options).toEqual([
      'Administración y finanzas',
      'Agricultura y agroindustria',
      'Atención al cliente',
      'Comercio y ventas',
      'Construcción',
      'Diseño y marketing',
      'Educación',
      'Gastronomía y turismo',
      'Logística y transporte',
      'Operaciones y producción',
      'Salud',
      'Tecnología y datos',
      'Otra',
    ])
  })

  it.each(['Tecnología', 'tecnología y datos', 'Atención a clientes', '', undefined])(
    'rechaza %j y pide elegir de la lista',
    (value) => {
      const result = JobCategorySchema.safeParse(value)
      expect(result.error?.issues.map(({ message }) => message)).toEqual([
        'Elige una categoría de la lista.',
      ])
    },
  )
})
