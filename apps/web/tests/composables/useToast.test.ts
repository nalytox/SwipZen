import { afterEach, describe, expect, it, vi } from 'vitest'
import { useToast } from '../../src/composables/useToast'

afterEach(() => {
  const { toasts, dismiss } = useToast()
  toasts.value.forEach((t) => dismiss(t.id))
  vi.useRealTimers()
})

describe('useToast', () => {
  it('agrega un toast con tipo info por defecto', () => {
    vi.useFakeTimers()
    const { toasts, show } = useToast()
    show('Hola')
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0]).toMatchObject({ message: 'Hola', kind: 'info' })
  })

  it('comparte el estado entre llamadas', () => {
    vi.useFakeTimers()
    useToast().show('Uno', 'error')
    expect(useToast().toasts.value[0]).toMatchObject({ message: 'Uno', kind: 'error' })
  })

  it('quita un toast con dismiss', () => {
    vi.useFakeTimers()
    const { toasts, show, dismiss } = useToast()
    const id = show('Hola')
    dismiss(id)
    expect(toasts.value).toHaveLength(0)
  })

  it('cierra cada toast solo a los 4 s', () => {
    vi.useFakeTimers()
    const { toasts, show } = useToast()
    show('Uno')
    vi.advanceTimersByTime(2000)
    show('Dos')
    vi.advanceTimersByTime(2000)
    expect(toasts.value.map((t) => t.message)).toEqual(['Dos'])
    vi.advanceTimersByTime(2000)
    expect(toasts.value).toHaveLength(0)
  })
})
