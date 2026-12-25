import type { EmployerPublic } from '@swipzen/shared/common'
import type { EmployerProfile, EmployerProfileInput } from '@swipzen/shared/employer'
import type { Prisma } from '../../generated/prisma/client'
import { AppError } from '../../lib/errors'
import { logger } from '../../lib/logger'
import { prisma } from '../../lib/prisma'
import { saveUpload, storage } from '../../storage'

const publicFields = {
  id: true,
  companyName: true,
  description: true,
  city: true,
  country: true,
  website: true,
  logoFileId: true,
  imageFileId: true,
  imageShape: true,
} satisfies Prisma.EmployerProfileSelect

const ownFields = {
  ...publicFields,
  contactEmail: true,
  phone: true,
} satisfies Prisma.EmployerProfileSelect

export async function getOwnProfile(userId: string): Promise<EmployerProfile> {
  const profile = await prisma.employerProfile.findUnique({ where: { userId }, select: ownFields })
  if (!profile) throw new AppError('NOT_FOUND', { message: 'Completa el perfil de tu empresa.' })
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

export async function replaceLogo(
  userId: string,
  file: Express.Multer.File,
): Promise<EmployerProfile> {
  // Antes de guardar el archivo: sin perfil quedaría huérfano.
  await getOwnProfile(userId)
  const { id: logoFileId } = await saveUpload({
    ownerUserId: userId,
    kind: 'LOGO',
    buffer: file.buffer,
    mime: file.mimetype,
    originalName: file.originalname,
  })
  const { profile, previous } = await prisma.$transaction(async (tx) => {
    // Sin el bloqueo, dos subidas a la vez leen el mismo logo anterior y una queda huérfana.
    await tx.$queryRaw`SELECT 1 FROM employer_profiles WHERE user_id = ${userId}::uuid FOR UPDATE`
    const { logoFile: previous } = await tx.employerProfile.findUniqueOrThrow({
      where: { userId },
      select: { logoFile: true },
    })
    const profile = await tx.employerProfile.update({
      where: { userId },
      data: { logoFileId },
      select: ownFields,
    })
    if (previous) await tx.file.delete({ where: { id: previous.id } })
    return { profile, previous }
  })
  if (previous) {
    const { storageKey } = previous
    await storage.delete(storageKey).catch((err: unknown) => {
      logger.error({ err, storageKey }, 'No se pudo borrar el archivo del logo anterior')
    })
  }
  return profile
}

export async function getPublicProfile(id: string): Promise<EmployerPublic> {
  const profile = await prisma.employerProfile.findUnique({ where: { id }, select: publicFields })
  if (!profile) throw new AppError('NOT_FOUND')
  return profile
}
