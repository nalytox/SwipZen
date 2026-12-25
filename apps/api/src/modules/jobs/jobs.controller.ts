import type { JobOfferForEmployer, JobOfferInput, JobStatusInput } from '@swipzen/shared/employer'
import type { Request, Response } from 'express'
import { currentUser } from '../../middleware/auth'
import * as jobsService from './jobs.service'

export async function createJob(req: Request, res: Response<JobOfferForEmployer>) {
  const input: JobOfferInput = req.body
  res.status(201).json(await jobsService.createJob(currentUser(req).id, input))
}

export async function getJob(req: Request<{ id: string }>, res: Response<JobOfferForEmployer>) {
  res.json(await jobsService.getJob(currentUser(req).id, req.params.id))
}

export async function updateJob(req: Request<{ id: string }>, res: Response<JobOfferForEmployer>) {
  const input: JobOfferInput = req.body
  res.json(await jobsService.updateJob(currentUser(req).id, req.params.id, input))
}

export async function changeJobStatus(
  req: Request<{ id: string }>,
  res: Response<JobOfferForEmployer>,
) {
  const { status }: JobStatusInput = req.body
  res.json(await jobsService.changeJobStatus(currentUser(req).id, req.params.id, status))
}

export async function deleteJob(req: Request<{ id: string }>, res: Response) {
  await jobsService.deleteJob(currentUser(req).id, req.params.id)
  res.sendStatus(204)
}
