import type { JobOfferForEmployer, JobOfferInput } from '@swipzen/shared/employer'
import type { Prisma } from '../../generated/prisma/client'
import { AppError } from '../../lib/errors'
import { prisma } from '../../lib/prisma'

// Con select, una columna nueva o interna no llega a la respuesta.
const jobFields = {
  id: true,
  title: true,
  companyName: true,
  imageFileId: true,
  location: true,
  modality: true,
  contractType: true,
  category: true,
  salaryMin: true,
  salaryMax: true,
  salaryCurrency: true,
  summary: true,
  sectionExperience: true,
  sectionProfile: true,
  sectionResponsibilities: true,
  sectionBenefits: true,
  status: true,
  publishedAt: true,
} satisfies Record<keyof JobOfferForEmployer, true>

type JobRow = Prisma.JobOfferGetPayload<{ select: typeof jobFields }>

function toJobOffer({ publishedAt, ...job }: JobRow): JobOfferForEmployer {
  return { ...job, publishedAt: publishedAt?.toISOString() ?? null }
}

// Una oferta ajena o borrada queda igual que una que no existe.
function ownJob(userId: string, id: string) {
  return { id, deletedAt: null, employer: { userId } } satisfies Prisma.JobOfferWhereInput
}

async function findEmployer(userId: string) {
  const employer = await prisma.employerProfile.findUnique({
    where: { userId },
    select: { id: true, companyName: true },
  })
  if (!employer) {
    throw new AppError('NOT_FOUND', {
      message: 'Completa el perfil de tu empresa antes de crear una oferta.',
    })
  }
  return employer
}

export async function createJob(
  userId: string,
  input: JobOfferInput,
): Promise<JobOfferForEmployer> {
  const employer = await findEmployer(userId)
  const job = await prisma.jobOffer.create({
    data: {
      ...input,
      companyName: input.companyName ?? employer.companyName,
      employerId: employer.id,
    },
    select: jobFields,
  })
  return toJobOffer(job)
}

export async function getJob(userId: string, id: string): Promise<JobOfferForEmployer> {
  const job = await prisma.jobOffer.findFirst({ where: ownJob(userId, id), select: jobFields })
  if (!job) throw new AppError('NOT_FOUND')
  return toJobOffer(job)
}

export async function updateJob(
  userId: string,
  id: string,
  input: JobOfferInput,
): Promise<JobOfferForEmployer> {
  const employer = await findEmployer(userId)
  const [job] = await prisma.jobOffer.updateManyAndReturn({
    where: ownJob(userId, id),
    data: { ...input, companyName: input.companyName ?? employer.companyName },
    select: jobFields,
  })
  if (!job) throw new AppError('NOT_FOUND')
  return toJobOffer(job)
}
