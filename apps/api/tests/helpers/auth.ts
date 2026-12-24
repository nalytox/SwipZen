import type { Role } from '@swipzen/shared/common'
import { signAccessToken } from '../../src/lib/jwt'
import { createCandidate, createEmployer } from './factories'

// Firma el token directo: pasar por el login real calcularía argon2 en cada test.
export async function loginAs(role: Role): Promise<{
  userId: string
  profileId: string
  headers: { Authorization: string }
}> {
  const profile = role === 'CANDIDATE' ? await createCandidate() : await createEmployer()
  const token = signAccessToken({ id: profile.userId, role })
  return {
    userId: profile.userId,
    profileId: profile.id,
    headers: { Authorization: `Bearer ${token}` },
  }
}
