import { z } from 'zod'

export const paginated = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.string().nullable() })

export type Paginated<T> = { items: T[]; nextCursor: string | null }
