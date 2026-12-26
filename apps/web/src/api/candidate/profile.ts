import {
  CandidateProfileSchema,
  EducationSchema,
  ExperienceSchema,
  ResumeSchema,
  type CandidateProfile,
  type CandidateProfileInput,
  type Education,
  type EducationInput,
  type Experience,
  type ExperienceInput,
  type Resume,
} from '@swipzen/shared/candidate'
import { apiFetch } from '../client'

const ME = '/candidates/me'

export function getOwnProfile(signal?: AbortSignal): Promise<CandidateProfile> {
  return apiFetch(ME, { schema: CandidateProfileSchema, signal })
}

export function saveOwnProfile(input: CandidateProfileInput): Promise<CandidateProfile> {
  return apiFetch(ME, { method: 'PUT', body: input, schema: CandidateProfileSchema })
}

export function createExperience(input: ExperienceInput): Promise<Experience> {
  return apiFetch(`${ME}/experiences`, { method: 'POST', body: input, schema: ExperienceSchema })
}

export function updateExperience(id: string, input: ExperienceInput): Promise<Experience> {
  return apiFetch(`${ME}/experiences/${id}`, {
    method: 'PUT',
    body: input,
    schema: ExperienceSchema,
  })
}

export function deleteExperience(id: string): Promise<void> {
  return apiFetch<void>(`${ME}/experiences/${id}`, { method: 'DELETE' })
}

export function createEducation(input: EducationInput): Promise<Education> {
  return apiFetch(`${ME}/educations`, { method: 'POST', body: input, schema: EducationSchema })
}

export function updateEducation(id: string, input: EducationInput): Promise<Education> {
  return apiFetch(`${ME}/educations/${id}`, {
    method: 'PUT',
    body: input,
    schema: EducationSchema,
  })
}

export function deleteEducation(id: string): Promise<void> {
  return apiFetch<void>(`${ME}/educations/${id}`, { method: 'DELETE' })
}

export function getResumes(): Promise<Resume[]> {
  return apiFetch(`${ME}/resumes`, { schema: ResumeSchema.array() })
}
