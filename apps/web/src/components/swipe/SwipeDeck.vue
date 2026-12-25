<script setup lang="ts" generic="T extends { id: string }">
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { takeArrowKey, type SwipeDirection } from '../../composables/useSwipe'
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

// Ids instead of a position, because the screen can add, remove or filter items at any time.
const decided = ref(new Set<string>())
// The decided card stays on top until its exit animation ends.
const leaving = shallowRef<T | null>(null)

// An item that left the list is forgotten, so putting it back shows it again.
watch(
  () => props.items.map((item) => item.id),
  (ids) => {
    const present = new Set(ids)
    for (const id of decided.value) if (!present.has(id)) decided.value.delete(id)
  },
)

const pending = computed(() => props.items.filter((item) => !decided.value.has(item.id)))
const current = computed<T | undefined>(() => leaving.value ?? pending.value[0])
const next = computed<T | undefined>(() =>
  pending.value.find((item) => item.id !== current.value?.id),
)

const root = useTemplateRef<HTMLElement>('root')
const stage = useTemplateRef<HTMLElement>('stage')
const card = useTemplateRef<InstanceType<typeof SwipeCard>>('card')
const emptyEl = useTemplateRef<HTMLElement>('emptyEl')
const hintId = useId()

function onCardSwipe(dir: SwipeDirection) {
  const item = current.value
  if (!item) return
  leaving.value = item
  decided.value.add(item.id)
  if (dir === 'right') emit('swipe-right', item)
  else emit('swipe-left', item)
}

function onCardGone() {
  leaving.value = null
  if (pending.value.length === 0) emit('empty')
}

// The previous card unmounts, whether it was decided or the list changed, so focus has to be
// moved by hand to keep arrow keys working.
watch(
  () => current.value?.id,
  async (id) => {
    const focused = document.activeElement
    const wasOnContent = (stage.value ?? emptyEl.value)?.contains(focused) ?? false
    const wasInDeck = root.value?.contains(focused) ?? false
    await nextTick()
    if (id === undefined) {
      if (wasInDeck) emptyEl.value?.focus()
    } else if (wasOnContent) {
      card.value?.focus()
    }
  },
)

const USES_ARROWS =
  'input, textarea, select, [role="radio"], [contenteditable]:not([contenteditable="false"])'
const CARD_CONTROLS = '[data-swipe-card] a[href], [data-swipe-card] button'

// Arrows work from anywhere in the deck. The card handles its own, and those arrive here prevented.
function onKeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || !card.value || !(event.target instanceof Element)) return
  if (event.target.closest(`${USES_ARROWS}, ${CARD_CONTROLS}`)) return
  const dir = takeArrowKey(event)
  if (dir) card.value.swipe(dir)
}

// A held Enter clicks a button over and over, and each click would decide another card.
function ignoreRepeat(event: KeyboardEvent) {
  if (event.repeat) event.preventDefault()
}

defineExpose({
  focus: () => card.value?.focus(),
  // Shows a decided item again, for when its decision could not be saved.
  restore: (id: string) => {
    decided.value.delete(id)
  },
})
</script>

<template>
  <section ref="root" :aria-label="label" class="flex w-full flex-col gap-5" @keydown="onKeydown">
    <template v-if="current">
      <div ref="stage" class="grid w-full grid-cols-1">
        <div
          v-if="next"
          :key="next.id"
          aria-hidden="true"
          inert
          class="pointer-events-none relative col-start-1 row-start-1 translate-y-2.5"
        >
          <slot name="card" :item="next" />
          <span
            class="absolute inset-0 bg-brand-200/90 transition-opacity duration-250 motion-reduce:transition-none"
            :class="{ 'opacity-0': leaving }"
          />
        </div>
        <SwipeCard
          ref="card"
          :key="current.id"
          class="col-start-1 row-start-1"
          :accept-label="acceptLabel"
          :reject-label="rejectLabel"
          :threshold="threshold"
          :aria-label="`${label}: tarjeta actual`"
          :aria-describedby="hintId"
          @swipe="onCardSwipe"
          @gone="onCardGone"
        >
          <slot name="card" :item="current" />
        </SwipeCard>
      </div>

      <p :id="hintId" class="sr-only">
        Arrastra la tarjeta o usa las flechas: derecha para «{{ acceptLabel }}», izquierda para «{{
          rejectLabel
        }}».
      </p>

      <!-- Sticky so a card with long texts cannot push the decision under the mobile menu. Not in a
           very low window (a lot of zoom), where it would leave no room to read the card. -->
      <div
        class="bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 mt-1 grid grid-cols-2 max-md:[@media(min-height:30rem)]:sticky"
      >
        <button
          type="button"
          data-decision="reject"
          class="flex min-h-14 items-center justify-center gap-1.5 bg-brand-200 px-2 text-base font-semibold text-ink hover:bg-brand-300"
          @keydown.enter="ignoreRepeat"
          @click="card?.swipe('left')"
        >
          <AppIcon name="close" :size="18" />
          {{ rejectLabel }}
        </button>
        <button
          type="button"
          data-decision="accept"
          class="relative flex min-h-14 items-center justify-center gap-1.5 bg-brand-700 px-2 text-base font-semibold text-white before:absolute before:inset-y-0 before:-left-1.5 before:w-3 before:bg-brand-300 before:mix-blend-multiply hover:bg-brand-800"
          @keydown.enter="ignoreRepeat"
          @click="card?.swipe('right')"
        >
          <AppIcon name="check" :size="18" />
          {{ acceptLabel }}
        </button>
      </div>
    </template>

    <div v-else ref="emptyEl" tabindex="-1" class="w-full focus:outline-none">
      <slot name="empty" />
    </div>
  </section>
</template>
