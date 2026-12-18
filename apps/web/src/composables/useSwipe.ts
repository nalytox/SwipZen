import { ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

export type SwipeDirection = 'left' | 'right'

export type UseSwipeOptions = {
  threshold?: MaybeRefOrGetter<number>
  onSwipe: (dir: SwipeDirection) => void
}

const DEFAULT_THRESHOLD = 100

const KEY_DIRECTIONS: Record<string, SwipeDirection> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
}

export function useSwipe(target: MaybeRefOrGetter<HTMLElement | null>, options: UseSwipeOptions) {
  const offsetX = ref(0)
  const isDragging = ref(false)
  let startX = 0
  let activePointerId: number | null = null

  function swipe(dir: SwipeDirection) {
    options.onSwipe(dir)
  }

  function reset() {
    activePointerId = null
    isDragging.value = false
    offsetX.value = 0
  }

  function onPointerDown(event: PointerEvent) {
    if (activePointerId !== null) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const el = event.currentTarget
    if (!(el instanceof HTMLElement)) return

    activePointerId = event.pointerId
    startX = event.clientX
    isDragging.value = true
    // Keeps receiving moves even if the finger or mouse leaves the card mid-drag.
    el.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerId !== activePointerId) return
    offsetX.value = event.clientX - startX
  }

  function onPointerUp(event: PointerEvent) {
    if (event.pointerId !== activePointerId) return
    const distance = event.clientX - startX
    reset()
    if (Math.abs(distance) >= toValue(options.threshold ?? DEFAULT_THRESHOLD)) {
      swipe(distance > 0 ? 'right' : 'left')
    }
  }

  function onPointerCancel(event: PointerEvent) {
    if (event.pointerId === activePointerId) reset()
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const dir = KEY_DIRECTIONS[event.key]
    if (!dir) return
    event.preventDefault()
    swipe(dir)
  }

  watch(
    () => toValue(target),
    (el, _previous, onCleanup) => {
      if (!el) return
      // pan-y lets the browser keep vertical scrolling; it fires pointercancel when it takes over.
      el.style.touchAction = 'pan-y'
      el.addEventListener('pointerdown', onPointerDown)
      el.addEventListener('pointermove', onPointerMove)
      el.addEventListener('pointerup', onPointerUp)
      el.addEventListener('pointercancel', onPointerCancel)
      el.addEventListener('keydown', onKeyDown)
      onCleanup(() => {
        el.removeEventListener('pointerdown', onPointerDown)
        el.removeEventListener('pointermove', onPointerMove)
        el.removeEventListener('pointerup', onPointerUp)
        el.removeEventListener('pointercancel', onPointerCancel)
        el.removeEventListener('keydown', onKeyDown)
        reset()
      })
    },
    { immediate: true, flush: 'post' },
  )

  return { offsetX, isDragging, swipe }
}
