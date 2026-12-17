import { z } from 'zod'
import { ApplicationStatusSchema } from '../enums'
import { CandidateForEmployerSchema } from './candidate'
import { JobOfferCardSchema } from './job-offer'

export const ApplicationForEmployerSchema = z.object({
  id: z.uuid(),
  status: ApplicationStatusSchema,
  submittedAt: z.iso.datetime(),
  decidedAt: z.iso.datetime().nullable(),
  coverLetter: z.string().nullable(),
  resumeFileId: z.uuid(),
  answers: z.array(
    z.object({ questionId: z.uuid(), questionText: z.string(), answer: z.boolean() }),
  ),
  candidate: CandidateForEmployerSchema,
  jobOffer: z.object({ id: z.uuid(), title: z.string() }),
})
export type ApplicationForEmployer = z.infer<typeof ApplicationForEmployerSchema>

export const ApplicationForCandidateSchema = z.object({
  id: z.uuid(),
  status: ApplicationStatusSchema,
  submittedAt: z.iso.datetime(),
  decidedAt: z.iso.datetime().nullable(),
  jobOffer: JobOfferCardSchema,
})
export type ApplicationForCandidate = z.infer<typeof ApplicationForCandidateSchema>
