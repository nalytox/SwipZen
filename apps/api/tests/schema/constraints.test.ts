import { beforeEach, describe, expect, it } from 'vitest'
import { resetDb, testPrisma } from '../helpers/db'
import {
  createApplication,
  createCandidate,
  createEmployer,
  createFile,
  createJobOffer,
  createResume,
} from '../helpers/factories'

async function setup(status: 'PENDING' | 'ACCEPTED' | 'MATCH' = 'ACCEPTED') {
  const candidate = await createCandidate()
  const employer = await createEmployer()
  const job = await createJobOffer(employer.id)
  const resume = await createResume(candidate.id, { isCurrent: true })
  const application = await createApplication({
    candidateId: candidate.id,
    jobOfferId: job.id,
    resumeId: resume.id,
    status,
  })
  return { candidate, employer, job, resume, application }
}

describe('restricciones del schema', () => {
  beforeEach(async () => {
    await resetDb()
  })

  it('match sin postulación en MATCH falla al confirmar, no al insertar', async () => {
    const { candidate, employer, job, application } = await setup('ACCEPTED')
    let inserted = false
    await expect(
      testPrisma.$transaction(async (tx) => {
        await tx.match.create({
          data: {
            applicationId: application.id,
            candidateId: candidate.id,
            employerId: employer.id,
            jobOfferId: job.id,
          },
        })
        inserted = true
      }),
    ).rejects.toThrow(/MATCH status/)
    expect(inserted).toBe(true)
    expect(await testPrisma.match.count()).toBe(0)
  })

  it('match junto con el paso a MATCH funciona', async () => {
    const { candidate, employer, job, application } = await setup('ACCEPTED')
    await testPrisma.$transaction(async (tx) => {
      await tx.application.update({ where: { id: application.id }, data: { status: 'MATCH' } })
      await tx.match.create({
        data: {
          applicationId: application.id,
          candidateId: candidate.id,
          employerId: employer.id,
          jobOfferId: job.id,
        },
      })
    })
    expect(await testPrisma.match.count()).toBe(1)
  })

  it('el match se puede insertar antes del paso a MATCH en la misma transacción', async () => {
    const { candidate, employer, job, application } = await setup('ACCEPTED')
    await testPrisma.$transaction(async (tx) => {
      await tx.match.create({
        data: {
          applicationId: application.id,
          candidateId: candidate.id,
          employerId: employer.id,
          jobOfferId: job.id,
        },
      })
      await tx.application.update({ where: { id: application.id }, data: { status: 'MATCH' } })
    })
    expect(await testPrisma.match.count()).toBe(1)
  })

  it('solo un CV vigente por candidato', async () => {
    const { candidate } = await setup()
    await expect(createResume(candidate.id, { isCurrent: true })).rejects.toMatchObject({
      code: 'P2002',
    })
    await expect(createResume(candidate.id, { isCurrent: false })).resolves.toBeTruthy()
  })

  it('postulación duplicada falla con P2002', async () => {
    const { candidate, job, resume } = await setup()
    await expect(
      createApplication({
        candidateId: candidate.id,
        jobOfferId: job.id,
        resumeId: resume.id,
        status: 'PENDING',
      }),
    ).rejects.toMatchObject({ code: 'P2002' })
  })

  it('segunda evaluación falla con P2002', async () => {
    const { employer, application } = await setup()
    const data = { applicationId: application.id, employerId: employer.id, decision: 'ACCEPT' }
    await testPrisma.applicationReview.create({ data: { ...data, decision: 'ACCEPT' } })
    await expect(
      testPrisma.applicationReview.create({ data: { ...data, decision: 'REJECT' } }),
    ).rejects.toMatchObject({ code: 'P2002' })
  })

  it('la imagen de una empresa y su forma se guardan las dos o ninguna (D-028)', async () => {
    const { id, userId } = await createEmployer()
    const { id: imageFileId } = await createFile(userId, 'COMPANY_IMAGE')
    const save = (data: { imageFileId: string | null; imageShape: 'WIDE' | null }) =>
      testPrisma.employerProfile.update({ where: { id }, data })

    const pair = /employer_profiles_image_pair/
    await expect(save({ imageFileId, imageShape: null })).rejects.toThrow(pair)
    await expect(save({ imageFileId: null, imageShape: 'WIDE' })).rejects.toThrow(pair)
    await expect(save({ imageFileId, imageShape: 'WIDE' })).resolves.toBeTruthy()
    await expect(save({ imageFileId: null, imageShape: null })).resolves.toBeTruthy()
  })

  it('segundo swipe falla con P2002', async () => {
    const { candidate, job } = await setup()
    const data = { candidateId: candidate.id, jobOfferId: job.id }
    await testPrisma.jobSwipe.create({ data: { ...data, direction: 'RIGHT' } })
    await expect(
      testPrisma.jobSwipe.create({ data: { ...data, direction: 'LEFT' } }),
    ).rejects.toMatchObject({ code: 'P2002' })
  })
})
