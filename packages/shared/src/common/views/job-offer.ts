import { z } from 'zod'
import { ModalitySchema } from '../enums'
import { EmployerPublicSchema } from './employer'

export const JobOfferCardSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  companyName: z.string(),
  logoFileId: z.uuid().nullable(),
  imageFileId: z.uuid().nullable(),
  location: z.string(),
  modality: ModalitySchema,
  contractType: z.string(),
  category: z.string(),
  salaryMin: z.number().int().nullable(),
  salaryMax: z.number().int().nullable(),
  salaryCurrency: z.string().nullable(),
  summary: z.string(),
  publishedAt: z.iso.datetime().nullable(),
})
export type JobOfferCard = z.infer<typeof JobOfferCardSchema>

export const JobQuestionViewSchema = z.object({
  id: z.uuid(),
  text: z.string(),
  position: z.number().int(),
  isRequired: z.boolean(),
})

export const JobOfferPublicSchema = JobOfferCardSchema.extend({
  sectionExperience: z.string().nullable(),
  sectionProfile: z.string().nullable(),
  sectionResponsibilities: z.string().nullable(),
  sectionBenefits: z.string().nullable(),
  employer: EmployerPublicSchema,
  questions: z.array(JobQuestionViewSchema),
})
export type JobOfferPublic = z.infer<typeof JobOfferPublicSchema>
