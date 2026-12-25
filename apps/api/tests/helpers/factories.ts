import { randomUUID } from 'node:crypto'
import type { ApplicationStatus, FileKind } from '../../src/generated/prisma/client'
import { testPrisma } from './db'

async function createUser(role: 'CANDIDATE' | 'EMPLOYER') {
  return testPrisma.user.create({
    data: { email: `${randomUUID()}@test.local`, passwordHash: 'hash', role },
  })
}

export async function createFile(ownerUserId: string, kind: FileKind) {
  return testPrisma.file.create({
    data: {
      ownerUserId,
      kind,
      storageKey: randomUUID(),
      mime: 'application/pdf',
      size: 1024,
      originalName: 'cv.pdf',
    },
  })
}

export async function createCandidate() {
  const user = await createUser('CANDIDATE')
  return testPrisma.candidateProfile.create({
    data: { userId: user.id, firstName: 'Ana', lastName: 'Pérez' },
  })
}

export async function createEmployer() {
  const user = await createUser('EMPLOYER')
  return testPrisma.employerProfile.create({
    data: { userId: user.id, companyName: 'Acme' },
  })
}

export async function createJobOffer(employerId: string) {
  return testPrisma.jobOffer.create({
    data: {
      employerId,
      title: 'Desarrollador',
      companyName: 'Acme',
      location: 'Santiago',
      modality: 'REMOTE',
      contractType: 'Indefinido',
      category: 'Tecnología y datos',
      summary: 'Resumen',
      sectionExperience: 'Experiencia',
      sectionProfile: 'Perfil',
      sectionResponsibilities: 'Responsabilidades',
      status: 'ACTIVE',
      publishedAt: new Date(),
    },
  })
}

export async function createResume(candidateId: string, { isCurrent }: { isCurrent: boolean }) {
  const candidate = await testPrisma.candidateProfile.findUniqueOrThrow({
    where: { id: candidateId },
  })
  const file = await createFile(candidate.userId, 'CV')
  return testPrisma.resume.create({ data: { candidateId, fileId: file.id, isCurrent } })
}

export async function createApplication(input: {
  candidateId: string
  jobOfferId: string
  resumeId: string
  status: ApplicationStatus
}) {
  return testPrisma.application.create({ data: input })
}

const FILE_HEADERS = {
  pdf: '255044462d312e340a',
  jpeg: 'ffd8ffe000104a46494600',
  png: '89504e470d0a1a0a',
  webp: '524946460000000057454250',
}

// Solo la cabecera es real: la API decide el tipo por los primeros bytes.
export function sampleFile(type: keyof typeof FILE_HEADERS, size = 64): Buffer {
  const buffer = Buffer.alloc(size)
  buffer.write(FILE_HEADERS[type], 'hex')
  return buffer
}
