import { RoleSchema, type Role } from '@swipzen/shared/common'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { env } from '../config/env'

export type AuthenticatedUser = { id: string; role: Role }

const ClaimsSchema = z.object({ sub: z.uuid(), role: RoleSchema })

export function signAccessToken({ id, role }: AuthenticatedUser): string {
  return jwt.sign({ role }, env.jwtAccessSecret, {
    algorithm: 'HS256',
    subject: id,
    expiresIn: '15m',
  })
}

export function verifyAccessToken(token: string): AuthenticatedUser | null {
  try {
    const payload = jwt.verify(token, env.jwtAccessSecret, { algorithms: ['HS256'] })
    const { sub, role } = ClaimsSchema.parse(payload)
    return { id: sub, role }
  } catch {
    return null
  }
}
