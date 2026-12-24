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
const MAX_ROTATION_DEG = 15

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
const rotation = computed(() =>
  Math.max(-MAX_ROTATION_DEG, Math.min(MAX_ROTATION_DEG, x.value / 15)),
)

const cardStyle = computed(() => ({
  transform: `translateX(${x.value}px) rotate(${rotation.value}deg)`,
  opacity: exitX.value === null ? 1 : 0,
}))

function hintOpacity(direction: 1 | -1) {
  const progress = (x.value * direction) / props.threshold
  return Math.max(0, Math.min(1, progress))
}

const acceptHintOpacity = computed(() => hintOpacity(1))
const rejectHintOpacity = computed(() => hintOpacity(-1))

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
    class="relative cursor-grab touch-pan-y rounded-card select-none active:cursor-grabbing"
    :class="{
      'transition-[transform,opacity] duration-250 ease-out motion-reduce:transition-none':
        !isDragging,
    }"
    :style="cardStyle"
    @dragstart.prevent
  >
    <slot />
    <span
      data-hint="accept"
      aria-hidden="true"
      class="pointer-events-none absolute top-6 left-5 -rotate-12 rounded-lg border-2 border-accept bg-accept-soft/95 px-3 py-1 text-sm font-extrabold tracking-wide text-accept uppercase shadow-sm"
      :style="{ opacity: acceptHintOpacity }"
      >{{ acceptLabel }}</span
    >
    <span
      data-hint="reject"
      aria-hidden="true"
      class="pointer-events-none absolute top-6 right-5 rotate-12 rounded-lg border-2 border-reject bg-reject-soft/95 px-3 py-1 text-sm font-extrabold tracking-wide text-reject uppercase shadow-sm"
      :style="{ opacity: rejectHintOpacity }"
      >{{ rejectLabel }}</span
    >
  </div>
</template>
