import { z } from 'zod'

// strictObject: un campo de contacto que se cuele debe hacer fallar el parse.
export const EmployerPublicSchema = z.strictObject({
  id: z.uuid(),
  companyName: z.string(),
  description: z.string().nullable(),
  city: z.string().nullable(),
  country: z.string().nullable(),
  website: z.string().nullable(),
  logoFileId: z.uuid().nullable(),
})
export type EmployerPublic = z.infer<typeof EmployerPublicSchema>
