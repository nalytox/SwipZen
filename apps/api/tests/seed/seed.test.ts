import { buffer } from 'node:stream/consumers'
import {
  APPLICATION_STATUSES,
  type ApplicationStatus,
  AuthResponseSchema,
  isProfileComplete,
  JOB_CATEGORIES,
  type ReviewDecision,
  type Role,
} from '@swipzen/shared/common'
import request from 'supertest'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { seedDemo } from '../../prisma/seed/demo'
import { env } from '../../src/config/env'
import { storage } from '../../src/storage'
import { testApp } from '../helpers/app'
import { resetDb, testPrisma } from '../helpers/db'

async function countRows(): Promise<Record<string, number>> {
  const tables = await testPrisma.$queryRaw<{ name: string }[]>`
    SELECT tablename AS name FROM pg_tables WHERE schemaname = 'public'`
  const counts: Record<string, number> = {}
  for (const { name } of tables) {
    const rows = await testPrisma.$queryRawUnsafe<{ count: number }[]>(
      `SELECT count(*)::int AS count FROM "${name}"`,
    )
    counts[name] = rows[0]!.count
  }
  return counts
}

describe('seedDemo', () => {
  beforeAll(async () => {
    await resetDb()
    await seedDemo()
  })

  it.each<[string, Role]>([
    ['empresa1@example.com', 'EMPLOYER'],
    ['empresa2@example.com', 'EMPLOYER'],
    ['candidato1@example.com', 'CANDIDATE'],
    ['candidato2@example.com', 'CANDIDATE'],
    ['candidato3@example.com', 'CANDIDATE'],
  ])('%s entra con Demo1234! como %s', async (email, role) => {
    const res = await request(testApp())
      .post('/api/v1/auth/login')
      .send({ email, password: 'Demo1234!' })
    expect(res.status).toBe(200)
    expect(AuthResponseSchema.parse(res.body).user).toMatchObject({ email, role })
  })

  it('cada empleador tiene una oferta activa, una pausada y un borrador sin publicar', async () => {
    const employers = await testPrisma.employerProfile.findMany({ include: { jobs: true } })
    expect(employers).toHaveLength(2)
    for (const { jobs } of employers) {
      const published = jobs.map(({ status, publishedAt }) => [status, publishedAt !== null])
      expect(published.sort()).toEqual([
        ['ACTIVE', true],
        ['DRAFT', false],
        ['PAUSED', true],
      ])
    }
  })

  it('cada oferta tiene 2 o 3 preguntas en orden y al menos una opcional', async () => {
    const jobs = await testPrisma.jobOffer.findMany({
      include: { questions: { orderBy: { position: 'asc' } } },
    })
    expect(jobs).toHaveLength(6)
    for (const { questions } of jobs) {
      expect([
        [1, 2],
        [1, 2, 3],
      ]).toContainEqual(questions.map(({ position }) => position))
      expect(questions.map(({ isRequired }) => isRequired)).toContain(false)
    }
  })

  it('las ofertas y las áreas de interés usan categorías de la lista (D-025)', async () => {
    const jobs = await testPrisma.jobOffer.findMany({ select: { category: true } })
    const candidates = await testPrisma.candidateProfile.findMany({
      select: { areaOfInterest: true },
    })
    const used = [
      ...jobs.map(({ category }) => category),
      ...candidates.map(({ areaOfInterest }) => areaOfInterest),
    ]
    expect(used).toHaveLength(9)
    for (const category of used) expect(JOB_CATEGORIES).toContain(category)
  })

  it('solo empresa2 no tiene email de contacto', async () => {
    const withoutEmail = await testPrisma.employerProfile.findMany({
      where: { contactEmail: null },
      select: { user: { select: { email: true } } },
    })
    expect(withoutEmail).toEqual([{ user: { email: 'empresa2@example.com' } }])
  })

  it('cada candidato tiene perfil completo, experiencia, formación y un CV vigente que se lee', async () => {
    const candidates = await testPrisma.candidateProfile.findMany({
      include: {
        experiences: true,
        educations: true,
        resumes: { where: { isCurrent: true }, include: { file: true } },
      },
    })
    expect(candidates).toHaveLength(3)
    for (const { experiences, educations, resumes, ...profile } of candidates) {
      expect(isProfileComplete(profile)).toBe(true)
      expect(experiences).not.toHaveLength(0)
      expect(educations).not.toHaveLength(0)
      expect(resumes).toHaveLength(1)
      const { file } = resumes[0]!
      expect(file).toMatchObject({
        ownerUserId: profile.userId,
        kind: 'CV',
        mime: 'application/pdf',
      })
      const content = await buffer(await storage.getStream(file.storageKey))
      expect(content.toString('latin1', 0, 4)).toBe('%PDF')
    }
  })

  it('hay postulaciones en los cinco estados y solo las evaluadas tienen revisión y fecha', async () => {
    const applications = await testPrisma.application.findMany({
      include: { jobOffer: true, review: true, match: true },
    })
    expect(new Set(applications.map(({ status }) => status))).toEqual(new Set(APPLICATION_STATUSES))
    const decisions: Partial<Record<ApplicationStatus, ReviewDecision>> = {
      ACCEPTED: 'ACCEPT',
      MATCH: 'ACCEPT',
      REJECTED: 'REJECT',
    }
    for (const { status, decidedAt, candidateId, jobOffer, review, match } of applications) {
      const { id: jobOfferId, employerId } = jobOffer
      const decision = decisions[status]
      expect(review).toEqual(decision ? expect.objectContaining({ employerId, decision }) : null)
      expect(decidedAt).toEqual(decision ? expect.any(Date) : null)
      expect(match).toEqual(
        status === 'MATCH'
          ? expect.objectContaining({ candidateId, employerId, jobOfferId })
          : null,
      )
    }
  })

  it('el match se crea en la misma transacción que su postulación (D-001)', async () => {
    const rows = await testPrisma.$queryRaw`
      SELECT m.xmin = a.xmin AS same FROM matches m JOIN applications a ON a.id = m.application_id`
    expect(rows).toEqual([{ same: true }])
  })

  it('cada postulación tiene swipe a la derecha, carta, CV vigente y respuestas con su pregunta', async () => {
    const applications = await testPrisma.application.findMany({
      include: { answers: true, resume: true, jobOffer: { include: { questions: true } } },
    })
    expect(applications).toHaveLength(6)
    for (const {
      candidateId,
      jobOfferId,
      coverLetter,
      resume,
      answers,
      jobOffer,
    } of applications) {
      const swipe = await testPrisma.jobSwipe.findUnique({
        where: { candidateId_jobOfferId: { candidateId, jobOfferId } },
      })
      expect(swipe?.direction).toBe('RIGHT')
      expect(coverLetter).toMatch(/\S/)
      expect(resume).toMatchObject({ candidateId, isCurrent: true })
      expect(new Map(answers.map((answer) => [answer.questionId, answer.questionText]))).toEqual(
        new Map(jobOffer.questions.map((question) => [question.id, question.text])),
      )
    }
  })

  it('empresa1 tiene dos postulantes por revisar en su oferta activa', async () => {
    const employer = { user: { email: 'empresa1@example.com' } }
    const pending = await testPrisma.application.count({
      where: { status: 'PENDING', jobOffer: { status: 'ACTIVE', employer } },
    })
    expect(pending).toBe(2)
  })

  it('a cada candidato le queda una oferta activa en el mazo', async () => {
    const candidates = await testPrisma.candidateProfile.findMany()
    expect(candidates).toHaveLength(3)
    for (const { id: candidateId } of candidates) {
      const deck = await testPrisma.jobOffer.count({
        where: { status: 'ACTIVE', swipes: { none: { candidateId } } },
      })
      expect(deck).toBeGreaterThan(0)
    }
  })
})

describe('repetir el seed', () => {
  let first: Record<string, number>

  beforeEach(async () => {
    await resetDb()
    await seedDemo()
    first = await countRows()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('corre dos veces sin error ni duplicados', async () => {
    expect(first).toMatchObject({ users: 5, job_offers: 6, applications: 6, matches: 1 })
    await seedDemo()
    expect(await countRows()).toEqual(first)
  })

  it('repone lo que falta y no pisa lo que se cambió a mano', async () => {
    const draft = await testPrisma.jobOffer.findFirstOrThrow({ where: { status: 'DRAFT' } })
    const active = await testPrisma.jobOffer.findFirstOrThrow({
      where: { status: 'ACTIVE', applications: { none: {} } },
    })
    await testPrisma.jobOffer.delete({ where: { id: draft.id } })
    const edited = await testPrisma.jobOffer.update({
      where: { id: active.id },
      data: {
        title: 'Título editado a mano',
        // Editar las preguntas reemplaza la lista: las nuevas ocupan las mismas posiciones.
        questions: { deleteMany: {}, create: { text: '¿Pregunta nueva?', position: 1 } },
      },
      include: { questions: true },
    })
    await seedDemo()
    expect(
      await testPrisma.jobOffer.findUnique({
        where: { id: active.id },
        include: { questions: true },
      }),
    ).toEqual(edited)
    expect(await testPrisma.jobOffer.count({ where: { id: draft.id } })).toBe(1)
  })

  it('si se corta a medias, al repetirlo queda completo', async () => {
    await resetDb()
    vi.spyOn(storage, 'put').mockRejectedValueOnce(new Error('disco lleno'))
    await expect(seedDemo()).rejects.toThrow('disco lleno')
    await seedDemo()
    expect(await countRows()).toEqual(first)
  })
})

it('el seed se niega a correr en producción, porque su contraseña es pública', async () => {
  vi.spyOn(env, 'nodeEnv', 'get').mockReturnValue('production')
  await expect(seedDemo()).rejects.toThrow('solo para desarrollo')
  vi.restoreAllMocks()
})
