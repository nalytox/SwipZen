import {
  CandidateProfileInputSchema,
  EducationInputSchema,
  ExperienceInputSchema,
} from '@swipzen/shared/candidate'
import { Router } from 'express'
import { requireRole } from '../../middleware/auth'
import { idParams, validate } from '../../middleware/validate'
import * as controller from './candidates.controller'

export const candidatesRouter = Router()

// Cubre todo lo que cuelga de /me.
candidatesRouter.use('/me', requireRole('CANDIDATE'))
candidatesRouter.get('/me', controller.getOwnProfile)
candidatesRouter.put(
  '/me',
  validate({ body: CandidateProfileInputSchema }),
  controller.saveOwnProfile,
)

candidatesRouter.get('/me/experiences', controller.listExperiences)
candidatesRouter.post(
  '/me/experiences',
  validate({ body: ExperienceInputSchema }),
  controller.createExperience,
)
candidatesRouter.put(
  '/me/experiences/:id',
  validate({ params: idParams, body: ExperienceInputSchema }),
  controller.updateExperience,
)
candidatesRouter.delete(
  '/me/experiences/:id',
  validate({ params: idParams }),
  controller.deleteExperience,
)

candidatesRouter.get('/me/educations', controller.listEducations)
candidatesRouter.post(
  '/me/educations',
  validate({ body: EducationInputSchema }),
  controller.createEducation,
)
candidatesRouter.put(
  '/me/educations/:id',
  validate({ params: idParams, body: EducationInputSchema }),
  controller.updateEducation,
)
candidatesRouter.delete(
  '/me/educations/:id',
  validate({ params: idParams }),
  controller.deleteEducation,
)
