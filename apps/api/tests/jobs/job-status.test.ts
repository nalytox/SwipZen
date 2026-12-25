import type { JobStatus } from '@swipzen/shared/common'
import { JobOfferForEmployerSchema } from '@swipzen/shared/employer'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { testApp } from '../helpers/app'
import { createOwnJob, PUBLISHED_AT, raceWhile, storedJob } from './helpers'

const app = testApp()

function changeStatus(id: string, body: object) {
  return request(app).patch(`/api/v1/employer/jobs/${id}/status`).send(body)
}

function createJobIn(status: JobStatus) {
  return createOwnJob({ status, publishedAt: status === 'DRAFT' ? null : PUBLISHED_AT })
}

describe('PATCH /employer/jobs/:id/status', () => {
  it.each<[JobStatus, JobStatus]>([
    ['DRAFT', 'ACTIVE'],
    ['DRAFT', 'CLOSED'],
    ['ACTIVE', 'PAUSED'],
    ['ACTIVE', 'CLOSED'],
    ['PAUSED', 'ACTIVE'],
    ['PAUSED', 'CLOSED'],
  ])('%s pasa a %s', async (from, to) => {
    const { headers, job } = await createJobIn(from)
    const res = await changeStatus(job.id, { status: to }).set(headers)
    expect(res.status).toBe(200)
    expect(JobOfferForEmployerSchema.safeParse(res.body).success).toBe(true)
    expect(res.body).toMatchObject({ id: job.id, status: to })
    expect(await storedJob(job.id)).toMatchObject({ status: to })
  })

  it.each<[JobStatus, JobStatus]>([
    ['DRAFT', 'DRAFT'],
    ['DRAFT', 'PAUSED'],
    ['ACTIVE', 'DRAFT'],
    ['ACTIVE', 'ACTIVE'],
    ['PAUSED', 'DRAFT'],
    ['PAUSED', 'PAUSED'],
    ['CLOSED', 'DRAFT'],
    ['CLOSED', 'ACTIVE'],
    ['CLOSED', 'PAUSED'],
    ['CLOSED', 'CLOSED'],
  ])('%s no puede pasar a %s', async (from, to) => {
    const { headers, job } = await createJobIn(from)
    const res = await changeStatus(job.id, { status: to }).set(headers)
    expect(res.status).toBe(409)
    expect(res.body).toEqual({ error: { code: 'INVALID_JOB_STATUS', message: expect.any(String) } })
    expect(await storedJob(job.id)).toEqual(job)
  })

  it('la primera publicación fija la fecha, y volver a publicar no la cambia', async () => {
    const { headers, job } = await createJobIn('DRAFT')
    const before = Date.now()
    const first = await changeStatus(job.id, { status: 'ACTIVE' }).set(headers)
    const publishedAt = Date.parse(first.body.publishedAt)
    expect(publishedAt).toBeGreaterThanOrEqual(before)
    expect(publishedAt).toBeLessThanOrEqual(Date.now())

    const paused = await changeStatus(job.id, { status: 'PAUSED' }).set(headers)
    expect(paused.body.publishedAt).toBe(first.body.publishedAt)
    const again = await changeStatus(job.id, { status: 'ACTIVE' }).set(headers)
    expect(again.status).toBe(200)
    expect(again.body.publishedAt).toBe(first.body.publishedAt)
  })

  it('cerrar un borrador lo deja sin fecha de publicación', async () => {
    const { headers, job } = await createJobIn('DRAFT')
    const res = await changeStatus(job.id, { status: 'CLOSED' }).set(headers)
    expect(res.status).toBe(200)
    expect(res.body.publishedAt).toBeNull()
  })

  it.each([
    ['un estado que no existe', { status: 'DELETED' }],
    ['un body sin estado', {}],
  ])('da 400 con %s y la oferta no cambia', async (_case, body) => {
    const { headers, job } = await createJobIn('ACTIVE')
    const res = await changeStatus(job.id, body).set(headers)
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(res.body.error.details).toEqual([{ path: 'status', message: expect.any(String) }])
    expect(await storedJob(job.id)).toEqual(job)
  })

  it('de dos cambios a la vez gana uno y el otro recibe 409', async () => {
    const { headers, job } = await createJobIn('ACTIVE')
    const results = await raceWhile(
      // Las dos alcanzan a leer ACTIVE, y ninguna puede escribir hasta que esperan ambas.
      (tx) => tx.$executeRaw`LOCK TABLE job_offers IN SHARE MODE`,
      [
        changeStatus(job.id, { status: 'PAUSED' }).set(headers),
        changeStatus(job.id, { status: 'CLOSED' }).set(headers),
      ],
    )
    const [winner, loser] = results.sort((a, b) => a.status - b.status)
    expect(winner!.status).toBe(200)
    expect(loser!.status).toBe(409)
    expect(loser!.body.error.code).toBe('INVALID_JOB_STATUS')
    expect(await storedJob(job.id)).toMatchObject({ status: winner!.body.status })
  })
})
