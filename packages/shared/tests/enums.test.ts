import { describe, expect, it } from 'vitest'
import { JOB_CATEGORIES, JobCategorySchema } from '../src/common'

describe('JobCategorySchema (D-025)', () => {
  it.each(JOB_CATEGORIES)('acepta "%s"', (category) => {
    expect(JobCategorySchema.parse(category)).toBe(category)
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

  it('no repite categorías', () => {
    expect(new Set(JOB_CATEGORIES).size).toBe(JOB_CATEGORIES.length)
  })
})
