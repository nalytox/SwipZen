import { Router } from 'express'
import { optionalAuth } from '../../middleware/auth'
import { idParams, validate } from '../../middleware/validate'
import { downloadFile } from './files.controller'

export const filesRouter = Router()

filesRouter.get('/:id', optionalAuth, validate({ params: idParams }), downloadFile)
