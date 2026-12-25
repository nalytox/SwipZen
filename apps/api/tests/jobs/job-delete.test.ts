import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { testApp } from '../helpers/app'
import { testPrisma } from '../helpers/db'
import { createApplication, createCandidate, createResume } from '../helpers/factories'
import { createOwnJob, raceWhile, storedJob } from './helpers'

const app = testApp()

function remove(id: string) {
  return request(app).delete(`/api/v1/employer/jobs/${id}`)
}

async function createApplicant() {
  const candidate = await createCandidate()
  const resume = await createResume(candidate.id, { isCurrent: true })
  return { candidateId: candidate.id, resumeId: resume.id }
}

describe('DELETE /employer/jobs/:id', () => {
  it('sin postulaciones la elimina con sus preguntas', async () => {
    const { headers, job } = await createOwnJob()
    const { candidateId } = await createApplicant()
    await testPrisma.jobQuestion.create({
      data: { jobOfferId: job.id, position: 1, text: '¿Tienes licencia de conducir?' },
    })
    await testPrisma.jobSwipe.create({
      data: { candidateId, jobOfferId: job.id, direction: 'RIGHT' },
    })
    const res = await remove(job.id).set(headers)
    expect(res.status).toBe(204)
    expect(res.text).toBe('')
    expect(await storedJob(job.id)).toBeNull()
    expect(await testPrisma.jobQuestion.count({ where: { jobOfferId: job.id } })).toBe(0)
    expect(await testPrisma.jobSwipe.count({ where: { jobOfferId: job.id } })).toBe(0)
  })

  it.each([
    ['pendiente', 'PENDING'],
    ['rechazada', 'REJECTED'],
    ['retirada', 'WITHDRAWN'],
  ] as const)(
    'con una postulación %s queda cerrada y marcada como borrada',
    async (_case, status) => {
      const { headers, job } = await createOwnJob()
      const application = await createApplication({
        ...(await createApplicant()),
        jobOfferId: job.id,
        status,
      })
      const before = Date.now()
      const res = await remove(job.id).set(headers)
      expect(res.status).toBe(204)
      expect(res.text).toBe('')
      const deleted = await storedJob(job.id)
      expect(deleted).toEqual({
        ...job,
        status: 'CLOSED',
        deletedAt: expect.any(Date),
        updatedAt: expect.any(Date),
      })
      expect(deleted!.deletedAt!.getTime()).toBeGreaterThanOrEqual(before)
      expect(deleted!.deletedAt!.getTime()).toBeLessThanOrEqual(Date.now())
      expect(await testPrisma.application.findUnique({ where: { id: application.id } })).toEqual(
        application,
      )
    },
  )

  it('si alguien postula mientras se borra, la postulación se conserva', async () => {
    const { headers, job } = await createOwnJob()
    const applicant = await createApplicant()
    const [res] = await raceWhile(
      (tx) => tx.application.create({ data: { ...applicant, jobOfferId: job.id } }),
      [remove(job.id).set(headers)],
    )
    expect(res!.status).toBe(204)
    expect(await storedJob(job.id)).toMatchObject({ status: 'CLOSED', deletedAt: expect.any(Date) })
    expect(await testPrisma.application.count({ where: { jobOfferId: job.id } })).toBe(1)
  })
})
