import { randomUUID } from 'node:crypto'
import { JobOfferPublicSchema } from '@swipzen/shared/common'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { loginWithoutProfile, type AuthHeaders } from '../candidates/helpers'
import { loginAs } from '../helpers/auth'
import { testPrisma } from '../helpers/db'
import { app, createJobs, type JobChanges } from './helpers'

function getJob(headers: AuthHeaders, id: string) {
  return request(app).get(`/api/v1/jobs/${id}`).set(headers)
}

describe('GET /jobs/:id', () => {
  it('responde solo los campos de JobOfferPublic, con las preguntas en orden', async () => {
    const { headers } = await loginAs('CANDIDATE')
    const [job] = await createJobs([
      {
        publishedAt: new Date('2026-01-15T12:00:00.000Z'),
        sectionBenefits: 'Colación',
        comunaCode: '13101',
        workSchedule: 'Completa',
        experienceLevel: '1 a 3 años',
        language: 'Inglés',
        isInclusive: true,
      },
    ])
    await testPrisma.employerProfile.update({
      where: { id: job!.employerId },
      data: { city: 'Rancagua', contactEmail: 'privado@acme.test', phone: '+56 9 0000 0000' },
    })
    await testPrisma.jobQuestion.createMany({
      data: [
        { jobOfferId: job!.id, position: 2, text: '¿Tienes licencia?', isRequired: false },
        { jobOfferId: job!.id, position: 1, text: '¿Puedes viajar?' },
      ],
    })
    const res = await getJob(headers, job!.id)
    expect(res.status).toBe(200)
    expect(JobOfferPublicSchema.strict().parse(res.body)).toEqual({
      id: job!.id,
      title: 'Desarrollador',
      companyName: 'Acme',
      logoFileId: null,
      companyImageFileId: null,
      companyImageShape: null,
      imageFileId: null,
      location: 'Santiago',
      modality: 'REMOTE',
      contractType: 'Indefinido',
      category: 'Tecnología y datos',
      salaryMin: null,
      salaryMax: null,
      salaryCurrency: null,
      summary: 'Resumen',
      publishedAt: '2026-01-15T12:00:00.000Z',
      workSchedule: 'Completa',
      experienceLevel: '1 a 3 años',
      educationLevel: null,
      language: 'Inglés',
      isInclusive: true,
      sectionExperience: 'Experiencia',
      sectionProfile: 'Perfil',
      sectionResponsibilities: 'Responsabilidades',
      sectionBenefits: 'Colación',
      employer: {
        id: job!.employerId,
        companyName: 'Acme',
        description: null,
        city: 'Rancagua',
        country: null,
        website: null,
        logoFileId: null,
        imageFileId: null,
        imageShape: null,
      },
      questions: [
        { id: expect.any(String), text: '¿Puedes viajar?', position: 1, isRequired: true },
        { id: expect.any(String), text: '¿Tienes licencia?', position: 2, isRequired: false },
      ],
    })
    expect(res.text).not.toContain('privado@acme.test')
    expect(res.text).not.toContain('+56 9 0000 0000')
  })

  it('también la ve quien aún no llena su perfil', async () => {
    const { headers } = await loginWithoutProfile()
    const [job] = await createJobs([{}])
    expect((await getJob(headers, job!.id)).status).toBe(200)
  })

  it.each<[string, JobChanges]>([
    ['un borrador', { status: 'DRAFT', publishedAt: null }],
    ['una pausada', { status: 'PAUSED' }],
    ['una cerrada', { status: 'CLOSED' }],
    ['una borrada', { deletedAt: new Date() }],
  ])('%s da 404', async (_case, changes) => {
    const { headers } = await loginAs('CANDIDATE')
    const [job] = await createJobs([changes])
    const res = await getJob(headers, job!.id)
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })

  it.each([
    ['que no existe', randomUUID()],
    ['mal formado', 'abc'],
  ])('un id %s da 404', async (_case, id) => {
    const { headers } = await loginAs('CANDIDATE')
    const res = await getJob(headers, id)
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })

  it('sin sesión da 401 y a una empresa, 403', async () => {
    const [job] = await createJobs([{}])
    const anonymous = await request(app).get(`/api/v1/jobs/${job!.id}`)
    expect(anonymous.status).toBe(401)
    expect(anonymous.body.error.code).toBe('UNAUTHENTICATED')
    const employer = await getJob((await loginAs('EMPLOYER')).headers, job!.id)
    expect(employer.status).toBe(403)
    expect(employer.body.error.code).toBe('FORBIDDEN')
  })
})
