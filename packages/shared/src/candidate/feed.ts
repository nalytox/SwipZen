import { z } from 'zod'
import { JobCategorySchema, ModalitySchema, SwipeDirectionSchema } from '../common'

const salaryFrom = z
  .string()
  .regex(/^\d+$/, 'Escribe el sueldo solo con números.')
  .transform(Number)
  .pipe(
    z
      .int()
      .positive('El sueldo tiene que ser mayor que cero.')
      .max(1_000_000_000, 'El sueldo es demasiado alto.'),
  )

const salaryCurrency = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, 'Usa el código de tres letras, por ejemplo CLP.')

// Postgres no guarda el año 0: sin este mínimo la API respondería 500.
export const InstantSchema = z.iso
  .datetime({ error: 'Usa una fecha y hora válidas, en UTC.', abort: true })
  .refine((value) => value >= '1900', 'Usa una fecha desde 1900.')

// Llega como query: todo es texto, y un valor repetido es una lista.
export const FeedFiltersSchema = z
  .object({
    modality: z
      .preprocess((value) => (typeof value === 'string' ? [value] : value), z.array(ModalitySchema))
      .optional(),
    category: JobCategorySchema.optional(),
    salaryFrom: salaryFrom.optional(),
    salaryCurrency: salaryCurrency.optional(),
    withSalary: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
    publishedAfter: InstantSchema.optional(),
  })
  .refine((filters) => !filters.salaryFrom || filters.salaryCurrency, {
    path: ['salaryCurrency'],
    error: 'Indica la moneda del sueldo.',
  })
export type FeedFilters = z.infer<typeof FeedFiltersSchema>

export const FeedQuerySchema = FeedFiltersSchema.safeExtend({ cursor: z.string().optional() })
export type FeedQuery = z.infer<typeof FeedQuerySchema>

export const FeedCountSchema = z.object({ count: z.int().nonnegative() })
export type FeedCount = z.infer<typeof FeedCountSchema>

export const SwipeInputSchema = z.object({ direction: SwipeDirectionSchema })
export type SwipeInput = z.infer<typeof SwipeInputSchema>
