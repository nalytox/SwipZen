import { z } from 'zod'

export const CandidateExperienceViewSchema = z.object({
  id: z.uuid(),
  company: z.string(),
  position: z.string(),
  startDate: z.iso.date(),
  endDate: z.iso.date().nullable(),
  description: z.string().nullable(),
})

export const CandidateEducationViewSchema = z.object({
  id: z.uuid(),
  institution: z.string(),
  degree: z.string(),
  field: z.string().nullable(),
  startDate: z.iso.date(),
  endDate: z.iso.date().nullable(),
})

// strictObject: email y phone nunca deben llegar al empleador antes del Match.
export const CandidateForEmployerSchema = z.strictObject({
  id: z.uuid(),
  firstName: z.string(),
  lastName: z.string(),
  city: z.string().nullable(),
  region: z.string().nullable(),
  country: z.string().nullable(),
  profession: z.string().nullable(),
  areaOfInterest: z.string().nullable(),
  skills: z.array(z.string()),
  bio: z.string().nullable(),
  photoFileId: z.uuid().nullable(),
  experiences: z.array(CandidateExperienceViewSchema),
  educations: z.array(CandidateEducationViewSchema),
})
export type CandidateForEmployer = z.infer<typeof CandidateForEmployerSchema>
