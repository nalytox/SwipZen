import type { AuthUser, LoginInput, RegisterInput } from '@swipzen/shared/common'
import argon2 from 'argon2'
import { Prisma } from '../../generated/prisma/client'
import { AppError } from '../../lib/errors'
import { signAccessToken } from '../../lib/jwt'
import { prisma } from '../../lib/prisma'
import { createOpaqueToken, hashToken, REFRESH_TOKEN_TTL_MS } from './auth.tokens'

export type Session = { accessToken: string; refreshToken: string; user: AuthUser }

// Hash de bytes al azar: comparar contra él tarda lo mismo que contra el de una cuenta real.
const DECOY_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$qPwdoFF9ymAk4xG6SFPo/g$NUR8i2GKIOkDx+64ege72uHE//X1q3yaw23tyyDldzs'

const userFields = { id: true, email: true, role: true } satisfies Prisma.UserSelect

// Copia campo por campo para que passwordHash nunca llegue a la respuesta.
function toSession({ id, email, role }: AuthUser, refreshToken: string): Session {
  return { accessToken: signAccessToken({ id, role }), refreshToken, user: { id, email, role } }
}

function newRefreshToken() {
  const { token, tokenHash } = createOpaqueToken()
  return { token, row: { tokenHash, expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS) } }
}

async function startSession(user: AuthUser): Promise<Session> {
  const { token, row } = newRefreshToken()
  await prisma.refreshToken.create({ data: { ...row, userId: user.id } })
  return toSession(user, token)
}

export async function register({ email, password, role }: RegisterInput): Promise<Session> {
  const passwordHash = await argon2.hash(password)
  const user = await prisma.user
    .create({ data: { email, passwordHash, role } })
    .catch((err: unknown) => {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new AppError('EMAIL_TAKEN')
      }
      throw err
    })
  return startSession(user)
}

export async function login({ email, password }: LoginInput): Promise<Session> {
  const user = await prisma.user.findUnique({ where: { email } })
  const passwordMatches = await argon2.verify(user?.passwordHash ?? DECOY_HASH, password)
  if (!user || !passwordMatches) throw new AppError('INVALID_CREDENTIALS')
  return startSession(user)
}

export async function refresh(refreshToken: string | undefined): Promise<Session> {
  if (!refreshToken) throw new AppError('UNAUTHENTICATED')
  const { token, row } = newRefreshToken()
  // Un solo UPDATE: de dos llamadas simultáneas con el mismo token, solo una encuentra la fila.
  const [rotated] = await prisma.refreshToken.updateManyAndReturn({
    where: { tokenHash: hashToken(refreshToken), revokedAt: null, expiresAt: { gt: new Date() } },
    data: row,
    select: { user: { select: userFields } },
  })
  if (!rotated) throw new AppError('UNAUTHENTICATED')
  return toSession(rotated.user, token)
}

export async function logout(refreshToken: string | undefined): Promise<void> {
  if (!refreshToken) return
  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(refreshToken) },
    data: { revokedAt: new Date() },
  })
}

export async function getMe(userId: string): Promise<AuthUser> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: userFields })
  if (!user) throw new AppError('UNAUTHENTICATED')
  return user
}
