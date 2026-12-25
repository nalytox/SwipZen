import type { FileKind } from '@swipzen/shared/common'

const MB = 1024 * 1024

const IMAGE = { mimes: ['image/jpeg', 'image/png', 'image/webp'], maxBytes: 3 * MB }

export const FILE_RULES: Record<FileKind, { mimes: readonly string[]; maxBytes: number }> = {
  CV: { mimes: ['application/pdf'], maxBytes: 5 * MB },
  PHOTO: IMAGE,
  LOGO: IMAGE,
  COMPANY_IMAGE: IMAGE,
  JOB_IMAGE: IMAGE,
}

export function detectMime(buffer: Buffer): string | null {
  const head = buffer.toString('latin1', 0, 12)
  if (head.startsWith('%PDF-')) return 'application/pdf'
  if (head.startsWith('\xff\xd8\xff')) return 'image/jpeg'
  if (head.startsWith('\x89PNG\r\n\x1a\n')) return 'image/png'
  if (head.startsWith('RIFF') && head.startsWith('WEBP', 8)) return 'image/webp'
  return null
}
