import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../../../src/api/candidate/profile'
import { PROFILE } from './mountProfile'

const ID = PROFILE.experiences[0]!.id
const EXPERIENCE = {
  company: 'Frigorífico Sur',
  position: 'Jefa de mantención',
  startDate: '2023-01-01',
  endDate: null,
  description: null,
}
const EDUCATION = {
  institution: 'Liceo Industrial',
  degree: 'Técnica de nivel medio',
  field: null,
  startDate: '2015-03-01',
  endDate: '2018-12-01',
}
const PROFILE_INPUT = {
  firstName: 'Rocío',
  lastName: 'Paredes',
  phone: null,
  city: null,
  region: null,
  country: null,
  comunaCode: null,
  profession: null,
  areaOfInterest: null,
  skills: ['Soldadura'],
  bio: null,
}

const RESUME = {
  id: '3b9d2c1e-6f4a-4d8b-8c7e-5a6b7c8d9e0f',
  fileId: '9c8b7a6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d',
  isCurrent: true,
  originalName: 'cv.pdf',
  size: 48213,
  createdAt: '2026-12-25T15:30:00.000Z',
}

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

describe('API del perfil del candidato', () => {
  it.each([
    ['GET', '', () => api.getOwnProfile(), PROFILE, undefined],
    ['PUT', '', () => api.saveOwnProfile(PROFILE_INPUT), PROFILE, PROFILE_INPUT],
    [
      'POST',
      '/experiences',
      () => api.createExperience(EXPERIENCE),
      PROFILE.experiences[0],
      EXPERIENCE,
    ],
    [
      'PUT',
      `/experiences/${ID}`,
      () => api.updateExperience(ID, EXPERIENCE),
      PROFILE.experiences[0],
      EXPERIENCE,
    ],
    ['DELETE', `/experiences/${ID}`, () => api.deleteExperience(ID), undefined, undefined],
    ['POST', '/educations', () => api.createEducation(EDUCATION), PROFILE.educations[0], EDUCATION],
    [
      'PUT',
      `/educations/${ID}`,
      () => api.updateEducation(ID, EDUCATION),
      PROFILE.educations[0],
      EDUCATION,
    ],
    ['DELETE', `/educations/${ID}`, () => api.deleteEducation(ID), undefined, undefined],
    ['GET', '/resumes', () => api.getResumes(), [RESUME], undefined],
  ])('%s /candidates/me%s', async (method, path, call, answer, body) => {
    fetchMock.mockResolvedValue(
      answer ? Response.json(answer) : new Response(null, { status: 204 }),
    )

    await expect(call()).resolves.toEqual(answer)

    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toMatch(new RegExp(`/api/v1/candidates/me${path}$`))
    expect(init?.method).toBe(method)
    expect(init?.body).toBe(body && JSON.stringify(body))
  })
})
