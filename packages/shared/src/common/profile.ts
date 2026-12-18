export type ProfileFields = {
  firstName?: string | null
  lastName?: string | null
  phone?: string | null
  city?: string | null
  country?: string | null
  profession?: string | null
}

const REQUIRED = ['firstName', 'lastName', 'phone', 'city', 'country', 'profession'] as const

export function isProfileComplete(profile: ProfileFields): boolean {
  return REQUIRED.every((key) => (profile[key]?.trim().length ?? 0) > 0)
}
