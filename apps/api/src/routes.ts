import { Router } from 'express'
import { candidateApplicationsRouter } from './modules/applications/candidate/applications.routes'
import { employerApplicationsRouter } from './modules/applications/employer/applications.routes'
import { createAuthRouter } from './modules/auth/auth.routes'
import { candidatesRouter } from './modules/candidates/candidates.routes'
import { employersRouter } from './modules/employers/employers.routes'
import { feedRouter, jobDetailRouter } from './modules/feed/feed.routes'
import { filesRouter } from './modules/files/files.routes'
import { jobsRouter } from './modules/jobs/jobs.routes'
import { matchesRouter } from './modules/matches/matches.routes'

// Ninguno va en la raíz: el router.use(requireRole(...)) de un módulo afectaría a los demás.
export function createApiRouter({ authRateLimit }: { authRateLimit: number }): Router {
  const router = Router()
  router.use('/auth', createAuthRouter(authRateLimit))
  router.use('/files', filesRouter)
  router.use('/candidates', candidatesRouter)
  router.use('/feed', feedRouter)
  router.use('/jobs', jobDetailRouter)
  router.use('/applications', candidateApplicationsRouter)
  router.use('/employers', employersRouter)
  router.use('/employer/jobs', jobsRouter)
  router.use('/employer', employerApplicationsRouter)
  router.use('/matches', matchesRouter)
  return router
}
