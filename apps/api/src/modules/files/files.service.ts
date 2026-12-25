import type { FileKind } from '@swipzen/shared/common'
import { AppError } from '../../lib/errors'
import type { AuthenticatedUser } from '../../lib/jwt'
import { prisma } from '../../lib/prisma'
import { storage } from '../../storage'

const PUBLIC_KINDS: readonly FileKind[] = ['LOGO', 'COMPANY_IMAGE', 'JOB_IMAGE']

export async function openFile(id: string, user: AuthenticatedUser | undefined) {
  const file = await prisma.file.findUnique({ where: { id } })
  if (!file) throw new AppError('NOT_FOUND')
  const isPublic = PUBLIC_KINDS.includes(file.kind)
  if (!isPublic) {
    if (!user) throw new AppError('UNAUTHENTICATED')
    if (user.id !== file.ownerUserId) throw new AppError('FORBIDDEN')
  }
  return { file, isPublic, stream: await storage.getStream(file.storageKey) }
}
