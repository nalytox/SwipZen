import type {
  CandidateProfile,
  CandidateProfileInput,
  Education,
  EducationInput,
  Experience,
  ExperienceInput,
  Resume,
} from '@swipzen/shared/candidate'
import type { Request, Response } from 'express'
import { currentUser } from '../../middleware/auth'
import * as candidateFilesService from './candidate-files.service'
import * as candidatesService from './candidates.service'

type ById = Request<{ id: string }>

export async function getOwnProfile(req: Request, res: Response<CandidateProfile>) {
  res.json(await candidatesService.getOwnProfile(currentUser(req).id))
}

export async function saveOwnProfile(req: Request, res: Response<CandidateProfile>) {
  const input: CandidateProfileInput = req.body
  res.json(await candidatesService.saveOwnProfile(currentUser(req).id, input))
}

export async function listExperiences(req: Request, res: Response<Experience[]>) {
  res.json(await candidatesService.listExperiences(currentUser(req).id))
}

export async function createExperience(req: Request, res: Response<Experience>) {
  const input: ExperienceInput = req.body
  res.status(201).json(await candidatesService.createExperience(currentUser(req).id, input))
}

export async function updateExperience(req: ById, res: Response<Experience>) {
  const input: ExperienceInput = req.body
  res.json(await candidatesService.updateExperience(currentUser(req).id, req.params.id, input))
}

export async function deleteExperience(req: ById, res: Response) {
  await candidatesService.deleteExperience(currentUser(req).id, req.params.id)
  res.status(204).end()
}

export async function listEducations(req: Request, res: Response<Education[]>) {
  res.json(await candidatesService.listEducations(currentUser(req).id))
}

export async function createEducation(req: Request, res: Response<Education>) {
  const input: EducationInput = req.body
  res.status(201).json(await candidatesService.createEducation(currentUser(req).id, input))
}

export async function updateEducation(req: ById, res: Response<Education>) {
  const input: EducationInput = req.body
  res.json(await candidatesService.updateEducation(currentUser(req).id, req.params.id, input))
}

export async function deleteEducation(req: ById, res: Response) {
  await candidatesService.deleteEducation(currentUser(req).id, req.params.id)
  res.status(204).end()
}

export async function replacePhoto(req: Request, res: Response<CandidateProfile>) {
  // upload(kind) no deja pasar una petición sin archivo.
  res.json(await candidateFilesService.replacePhoto(currentUser(req).id, req.file!))
}

export async function addResume(req: Request, res: Response<Resume>) {
  res.status(201).json(await candidateFilesService.addResume(currentUser(req).id, req.file!))
}

export async function listResumes(req: Request, res: Response<Resume[]>) {
  res.json(await candidateFilesService.listResumes(currentUser(req).id))
}
