import { ApiRequestError } from '../../../api/client'

// Same order as the API, except on a tie after editing: only the API knows which one was added last.
export function withItem<T extends { id: string; startDate: string }>(items: T[], saved: T): T[] {
  const exists = items.some((item) => item.id === saved.id)
  const next = exists
    ? items.map((item) => (item.id === saved.id ? saved : item))
    : [saved, ...items]
  return next.sort((a, b) => b.startDate.localeCompare(a.startDate))
}

export function isNotFound(error: unknown): boolean {
  return error instanceof ApiRequestError && error.code === 'NOT_FOUND'
}
