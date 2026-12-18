<script setup lang="ts" generic="T extends { id: string }">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue'
import type { SwipeDirection } from '../../composables/useSwipe'
import AppIcon from '../ui/AppIcon.vue'
import SwipeCard from './SwipeCard.vue'

const props = withDefaults(
  defineProps<{
    items: T[]
    label: string
    acceptLabel?: string
    rejectLabel?: string
    threshold?: number
  }>(),
  { acceptLabel: 'Me interesa', rejectLabel: 'No me interesa', threshold: 100 },
)

const emit = defineEmits<{
  'swipe-left': [item: T]
  'swipe-right': [item: T]
  empty: []
}>()

defineSlots<{
  card(props: { item: T }): unknown
  empty?(): unknown
}>()

const index = ref(0)
// Appending (pagination) keeps the position; any other new list starts over.
watch(
  () => props.items,
  (next, previous) => {
    const appended =
      next.length > previous.length && previous.every((item, i) => next[i]?.id === item.id)
    if (!appended) index.value = 0
  },
)

const current = computed<T | undefined>(() => props.items[index.value])
const next = computed<T | undefined>(() => props.items[index.value + 1])

const root = useTemplateRef<HTMLElement>('root')
const stage = useTemplateRef<HTMLElement>('stage')
const card = useTemplateRef<InstanceType<typeof SwipeCard>>('card')
const emptyEl = useTemplateRef<HTMLElement>('emptyEl')
const hintId = useId()

async function onCardSwipe(dir: SwipeDirection) {
  const item = current.value
  if (!item) return
  const focusWasOnCard = stage.value?.contains(document.activeElement) ?? false
  const focusWasInDeck = root.value?.contains(document.activeElement) ?? false

  index.value++
  if (dir === 'right') emit('swipe-right', item)
  else emit('swipe-left', item)
  const isEmpty = index.value >= props.items.length
  if (isEmpty) emit('empty')

  // The swiped card unmounts, so focus has to be moved by hand to keep arrow keys working.
  await nextTick()
  if (isEmpty) {
    if (focusWasInDeck) emptyEl.value?.focus()
  } else if (focusWasOnCard) {
    card.value?.focus()
  }
}

defineExpose({ focus: () => card.value?.focus() })
</script>

<template>
  <section ref="root" :aria-label="label" class="flex w-full flex-col items-center gap-6">
    <template v-if="current">
      <div ref="stage" class="grid w-full">
        <div
          v-if="next"
          :key="next.id"
          aria-hidden="true"
          inert
          class="pointer-events-none col-start-1 row-start-1 translate-y-3 scale-[0.95] opacity-70"
        >
          <slot name="card" :item="next" />
        </div>
        <SwipeCard
          ref="card"
          :key="current.id"
          class="col-start-1 row-start-1"
          :accept-label="acceptLabel"
          :reject-label="rejectLabel"
          :threshold="threshold"
          :aria-describedby="hintId"
          @swipe="onCardSwipe"
        >
          <slot name="card" :item="current" />
        </SwipeCard>
      </div>

      <p :id="hintId" class="sr-only">
        Arrastra la tarjeta o usa las flechas: derecha para «{{ acceptLabel }}», izquierda para «{{
          rejectLabel
        }}».
      </p>

      <div class="flex items-center justify-center gap-10">
        <button
          type="button"
          :aria-label="rejectLabel"
          :title="rejectLabel"
          class="grid size-16 place-items-center rounded-full border border-line bg-surface-raised text-reject shadow-card transition hover:bg-reject-soft active:scale-95 motion-reduce:transition-none"
          @click="card?.swipe('left')"
        >
          <AppIcon name="close" :size="30" />
        </button>
        <button
          type="button"
          :aria-label="acceptLabel"
          :title="acceptLabel"
          class="grid size-16 place-items-center rounded-full bg-accept text-white shadow-card transition hover:brightness-95 active:scale-95 motion-reduce:transition-none"
          @click="card?.swipe('right')"
        >
          <AppIcon name="check" :size="30" />
        </button>
      </div>
    </template>

    <div v-else ref="emptyEl" tabindex="-1" class="w-full focus:outline-none">
      <slot name="empty" />
    </div>
  </section>
</template>
