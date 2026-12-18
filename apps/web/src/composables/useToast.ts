import { readonly, ref } from 'vue'

export type ToastKind = 'info' | 'success' | 'error'

export interface Toast {
  id: number
  message: string
  kind: ToastKind
}

const TOAST_DURATION_MS = 4000

// Module-level state: every caller (any view and the single ToastHost) shares the same queue.
const toasts = ref<Toast[]>([])
const timers = new Map<number, ReturnType<typeof setTimeout>>()
let nextId = 1

function dismiss(id: number): void {
  const timer = timers.get(id)
  if (timer !== undefined) {
    clearTimeout(timer)
    timers.delete(id)
  }
  toasts.value = toasts.value.filter((toast) => toast.id !== id)
}

function show(message: string, kind: ToastKind = 'info'): number {
  const id = nextId++
  toasts.value = [...toasts.value, { id, message, kind }]
  timers.set(
    id,
    setTimeout(() => dismiss(id), TOAST_DURATION_MS),
  )
  return id
}

export function useToast() {
  return { toasts: readonly(toasts), show, dismiss }
}
