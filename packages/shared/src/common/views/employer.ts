import { z } from 'zod'
import { ImageShapeSchema } from '../enums'

// strictObject: un campo de contacto que se cuele debe hacer fallar el parse.
export const EmployerPublicSchema = z.strictObject({
  id: z.uuid(),
  companyName: z.string(),
  description: z.string().nullable(),
  city: z.string().nullable(),
  country: z.string().nullable(),
  website: z.string().nullable(),
  logoFileId: z.uuid().nullable(),
  imageFileId: z.uuid().nullable(),
  imageShape: ImageShapeSchema.nullable(),
})
export type EmployerPublic = z.infer<typeof EmployerPublicSchema>
