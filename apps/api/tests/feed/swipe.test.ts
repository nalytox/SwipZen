import { randomUUID } from 'node:crypto'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { loginWithoutProfile } from '../candidates/helpers'
import { loginAs } from '../helpers/auth'
import { testPrisma } from '../helpers/db'
import { raceWhile } from '../jobs/helpers'
import { app, createJobs, FEED, swipe, type JobChanges } from './helpers'

async function setup(changes: JobChanges = {}) {
  const { headers, profileId } = await loginAs('CANDIDATE')
  const [job] = await createJobs([changes])
  return { headers, profileId, jobId: job!.id }
}

function storedSwipes(jobOfferId: string) {
  return testPrisma.jobSwipe.findMany({
    where: { jobOfferId },
    select: { candidateId: true, direction: true },
  })
}

describe('POST /feed/jobs/:id/swipe', () => {
  it.each(['LEFT', 'RIGHT'])('guarda %s y responde 204 sin cuerpo', async (direction) => {
    const { headers, profileId, jobId } = await setup()
    const res = await swipe(headers, jobId, direction)
    expect(res.status).toBe(204)
    expect(res.text).toBe('')
    expect(await storedSwipes(jobId)).toEqual([{ candidateId: profileId, direction }])
  })

  it.each([
    ['la misma dirección', 'LEFT'],
    ['la otra dirección', 'RIGHT'],
  ])('un segundo swipe con %s da 409 y no cambia el primero', async (_case, direction) => {
    const { headers, profileId, jobId } = await setup()
    await swipe(headers, jobId, 'LEFT').expect(204)
    const res = await swipe(headers, jobId, direction)
    expect(res.status).toBe(409)
    expect(res.body.error.code).toBe('ALREADY_SWIPED')
    expect(await storedSwipes(jobId)).toEqual([{ candidateId: profileId, direction: 'LEFT' }])
  })

  it('de dos swipes a la vez queda uno y el otro recibe 409', async () => {
    const { headers, jobId } = await setup()
    // El bloqueo de la tabla deja leer: las dos peticiones llegan a insertar antes de seguir.
    const results = await raceWhile(
      (tx) => tx.$executeRaw`LOCK TABLE job_swipes IN SHARE MODE`,
      [swipe(headers, jobId, 'LEFT'), swipe(headers, jobId, 'RIGHT')],
    )
    expect(results.map((res) => res.status).sort()).toEqual([204, 409])
    expect(results.find((res) => res.status === 409)!.body.error.code).toBe('ALREADY_SWIPED')
    expect(await storedSwipes(jobId)).toHaveLength(1)
  })

  it('dos personas pueden decidir sobre la misma oferta', async () => {
    const { headers, jobId } = await setup()
    const other = await loginAs('CANDIDATE')
    await swipe(headers, jobId).expect(204)
    await swipe(other.headers, jobId).expect(204)
    expect(await storedSwipes(jobId)).toHaveLength(2)
  })

  it.each<[string, JobChanges, number, string]>([
    ['pausada', { status: 'PAUSED' }, 409, 'JOB_NOT_OPEN'],
    ['cerrada', { status: 'CLOSED' }, 409, 'JOB_NOT_OPEN'],
    ['en borrador', { status: 'DRAFT', publishedAt: null }, 404, 'NOT_FOUND'],
    ['cerrada sin publicarse', { status: 'CLOSED', publishedAt: null }, 404, 'NOT_FOUND'],
    ['borrada', { status: 'CLOSED', deletedAt: new Date() }, 404, 'NOT_FOUND'],
  ])('una oferta %s no se desliza', async (_case, changes, status, code) => {
    const { headers, jobId } = await setup(changes)
    const res = await swipe(headers, jobId)
    expect(res.status).toBe(status)
    expect(res.body.error.code).toBe(code)
    expect(await storedSwipes(jobId)).toEqual([])
  })

  it.each<[string, (id: string) => Parameters<typeof raceWhile>[0], number, string]>([
    ['la elimina', (id) => (tx) => tx.jobOffer.delete({ where: { id } }), 404, 'NOT_FOUND'],
    [
      'la marca como borrada',
      (id) => (tx) =>
        tx.jobOffer.update({ where: { id }, data: { status: 'CLOSED', deletedAt: new Date() } }),
      404,
      'NOT_FOUND',
    ],
    [
      'la pausa',
      (id) => (tx) => tx.jobOffer.update({ where: { id }, data: { status: 'PAUSED' } }),
      409,
      'JOB_NOT_OPEN',
    ],
  ])(
    'si la empresa %s en ese momento, espera y no guarda nada',
    async (_case, hold, status, code) => {
      const { headers, jobId } = await setup()
      const [res] = await raceWhile(hold(jobId), [swipe(headers, jobId)])
      expect(res!.status).toBe(status)
      expect(res!.body.error.code).toBe(code)
      expect(await storedSwipes(jobId)).toEqual([])
    },
  )

  it('sin perfil da 422', async () => {
    const { headers } = await loginWithoutProfile()
    const [job] = await createJobs([{}])
    const res = await swipe(headers, job!.id)
    expect(res.status).toBe(422)
    expect(res.body.error.code).toBe('PROFILE_INCOMPLETE')
    expect(await storedSwipes(job!.id)).toEqual([])
  })

  it.each([
    ['que no existe', randomUUID()],
    ['mal formado', 'abc'],
  ])('un id %s da 404', async (_case, id) => {
    const { headers } = await loginAs('CANDIDATE')
    const res = await swipe(headers, id)
    expect(res.status).toBe(404)
    expect(res.body.error.code).toBe('NOT_FOUND')
  })

  it('una dirección inválida da 400', async () => {
    const { headers, jobId } = await setup()
    const res = await swipe(headers, jobId, 'UP')
    expect(res.status).toBe(400)
    expect(res.body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ path: 'direction' }],
    })
    expect(await storedSwipes(jobId)).toEqual([])
  })

  it('sin sesión da 401 y a una empresa, 403', async () => {
    const { jobId } = await setup()
    const anonymous = await request(app).post(`${FEED}/${jobId}/swipe`).send({ direction: 'LEFT' })
    expect(anonymous.status).toBe(401)
    expect(anonymous.body.error.code).toBe('UNAUTHENTICATED')
    const employer = await swipe((await loginAs('EMPLOYER')).headers, jobId)
    expect(employer.status).toBe(403)
    expect(employer.body.error.code).toBe('FORBIDDEN')
    expect(await storedSwipes(jobId)).toEqual([])
  })
})
