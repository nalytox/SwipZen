<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import { useSwipe, type SwipeDirection } from '../../composables/useSwipe'

const props = withDefaults(
  defineProps<{ acceptLabel: string; rejectLabel: string; threshold?: number }>(),
  { threshold: 100 },
)

const emit = defineEmits<{ swipe: [dir: SwipeDirection]; gone: [] }>()

// Matches the duration-250 class used for the exit transition.
const LEAVE_MS = 250

const el = useTemplateRef<HTMLElement>('card')
const exitX = ref<number | null>(null)
let leaveTimer: ReturnType<typeof setTimeout> | undefined

const { offsetX, isDragging, swipe } = useSwipe(el, {
  threshold: () => props.threshold,
  onSwipe: leave,
})

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// `swipe` goes out at once, so leaving the screen mid-flight cannot lose the decision. `gone` waits
// for the animation, so the deck does not swap cards before it ends.
function leave(dir: SwipeDirection) {
  if (exitX.value !== null) return
  emit('swipe', dir)
  if (prefersReducedMotion()) {
    emit('gone')
    return
  }
  const sign = dir === 'right' ? 1 : -1
  exitX.value = sign * (window.innerWidth + (el.value?.offsetWidth ?? 0))
  leaveTimer = setTimeout(() => {
    // The deck may show this same card again (restore), so it cannot stay off screen.
    exitX.value = null
    emit('gone')
  }, LEAVE_MS)
}

onBeforeUnmount(() => clearTimeout(leaveTimer))

const x = computed(() => exitX.value ?? offsetX.value)

const cardStyle = computed(() => ({
  transform: `translateX(${x.value}px)`,
  opacity: exitX.value === null ? 1 : 0,
}))

// From 0 at rest to 1 when letting go already decides.
function hintStyle(direction: 1 | -1) {
  const progress = Math.max(0, Math.min(1, (x.value * direction) / props.threshold))
  return { opacity: progress, '--reach': progress }
}

defineExpose({
  swipe,
  focus: () => el.value?.focus(),
})
</script>

<template>
  <div
    ref="card"
    data-swipe-card
    role="group"
    tabindex="0"
    class="group relative cursor-grab touch-pan-y select-none active:cursor-grabbing"
    :class="{
      'transition-[transform,opacity] duration-250 ease-out motion-reduce:transition-none':
        !isDragging,
    }"
    :style="cardStyle"
    @dragstart.prevent
  >
    <slot />
    <!-- Saying yes slides your sheet over the card: the more you drag, the more they overlap.
         Saying no takes the color away. Both grow from nothing, so at rest they add no width to the
         page. The label travels on the edge that moves. -->
    <span
      data-hint="accept"
      aria-hidden="true"
      class="pointer-events-none absolute inset-y-0 left-[calc(-8.5rem*var(--reach))] flex w-[calc((8.5rem+48%)*var(--reach))] justify-end overflow-hidden bg-brand-300 pt-5 pr-4 text-xl font-bold text-ink mix-blend-multiply"
      :style="hintStyle(1)"
      ><span class="w-28 shrink-0">{{ acceptLabel }}</span></span
    >
    <span
      data-hint="reject"
      aria-hidden="true"
      class="pointer-events-none absolute inset-y-0 right-[calc(-8.5rem*var(--reach))] w-[calc((8.5rem+48%)*var(--reach))] overflow-hidden bg-surface/90 pt-5 text-xl font-bold text-ink-muted"
      :style="hintStyle(-1)"
      ><span class="ml-4 block w-28">{{ rejectLabel }}</span></span
    >
  </div>
</template>
