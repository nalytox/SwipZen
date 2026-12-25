import { z } from 'zod'
import { EmailSchema, EmployerPublicSchema } from '../common'
import { optional, optionalText, requiredText } from './fields'

export const EmployerProfileInputSchema = z.object({
  companyName: requiredText(120),
  description: optionalText(2000),
  city: optionalText(100),
  country: optionalText(100),
  contactEmail: optional(EmailSchema),
  phone: optional(
    z
      .string()
      .trim()
      // El primer grupo exige al menos ocho dígitos: '--------' también calza con el resto.
      .regex(
        /^(?=(?:\D*\d){8})\+?[\d\s()-]{8,20}$/,
        'Escribe un teléfono válido, por ejemplo +56 9 1234 5678.',
      ),
  ),
  // optionalText descarta el carácter nulo, que z.url deja pasar en la ruta y Postgres no guarda.
  website: optionalText(300).pipe(
    z
      .url({ protocol: /^https?$/, error: 'Escribe la dirección completa, con https://' })
      .nullable(),
  ),
})
export type EmployerProfileInput = z.infer<typeof EmployerProfileInputSchema>

// Lo que la empresa ve de sí misma: su ficha pública más el contacto.
export const EmployerProfileSchema = EmployerPublicSchema.extend({
  contactEmail: z.string().nullable(),
  phone: z.string().nullable(),
})
export type EmployerProfile = z.infer<typeof EmployerProfileSchema>
