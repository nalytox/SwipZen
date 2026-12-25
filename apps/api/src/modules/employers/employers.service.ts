import type { EmployerPublic } from '@swipzen/shared/common'
import type { EmployerProfile, EmployerProfileInput } from '@swipzen/shared/employer'
import type { Prisma } from '../../generated/prisma/client'
import { AppError } from '../../lib/errors'
import { prisma } from '../../lib/prisma'

const publicFields = {
  id: true,
  companyName: true,
  description: true,
  city: true,
  country: true,
  website: true,
  logoFileId: true,
} satisfies Prisma.EmployerProfileSelect

const ownFields = {
  ...publicFields,
  contactEmail: true,
  phone: true,
} satisfies Prisma.EmployerProfileSelect

export async function getOwnProfile(userId: string): Promise<EmployerProfile> {
  const profile = await prisma.employerProfile.findUnique({ where: { userId }, select: ownFields })
  if (!profile) throw new AppError('NOT_FOUND')
  return profile
}

export async function saveOwnProfile(
  userId: string,
  input: EmployerProfileInput,
): Promise<EmployerProfile> {
  return prisma.employerProfile.upsert({
    where: { userId },
    create: { ...input, userId },
    update: input,
    select: ownFields,
  })
}

export async function getPublicProfile(id: string): Promise<EmployerPublic> {
  const profile = await prisma.employerProfile.findUnique({ where: { id }, select: publicFields })
  if (!profile) throw new AppError('NOT_FOUND')
  return profile
}
