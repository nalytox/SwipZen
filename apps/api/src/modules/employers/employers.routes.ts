import { EmployerProfileInputSchema } from '@swipzen/shared/employer'
import { Router } from 'express'
import { requireRole } from '../../middleware/auth'
import { idParams, validate } from '../../middleware/validate'
import * as controller from './employers.controller'

export const employersRouter = Router()

// Cubre también /me/logo, y va antes de /:id, que es público.
employersRouter.use('/me', requireRole('EMPLOYER'))
employersRouter.get('/me', controller.getOwnProfile)
employersRouter.put(
  '/me',
  validate({ body: EmployerProfileInputSchema }),
  controller.saveOwnProfile,
)

employersRouter.get('/:id', validate({ params: idParams }), controller.getPublicProfile)
