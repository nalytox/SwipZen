import type { ZodError } from 'zod'
import { ApiRequestError } from '../../api/client'

export type FieldErrors = Partial<Record<string, string>>

const UNEXPECTED_ERROR = 'Ocurrió un error inesperado. Intenta de nuevo.'

// Zod's built-in messages are in English: fields whose schema has no Spanish message get one here.
export function fieldErrors(error: ZodError, messages: FieldErrors = {}): FieldErrors {
  const result: FieldErrors = {}
  for (const issue of error.issues) {
    const field = issue.path[0]
    if (typeof field !== 'string' || result[field]) continue
    result[field] = messages[field] ?? issue.message
  }
  return result
}

export function apiErrorMessage(error: unknown): string {
  return error instanceof ApiRequestError ? error.message : UNEXPECTED_ERROR
}
