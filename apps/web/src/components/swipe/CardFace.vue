<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { titleSize, wordWidth, type TitleSize } from './titleSize'

const props = defineProps<{
  title: string
  eyebrow?: string | null
  summary?: string | null
  to?: RouteLocationRaw
}>()

defineSlots<{
  default?(): unknown
  after?(): unknown
}>()

// On a phone and on desktop. No title starts at the last one: it is for when there is no room.
const SIZES = [
  '[--title:2.875rem] lg:[--title:3.5rem]',
  '[--title:2.375rem] lg:[--title:2.875rem]',
  '[--title:1.875rem] lg:[--title:2.375rem]',
  '[--title:1.5rem] lg:[--title:1.875rem]',
]
const STARTS_AT: Record<TitleSize, number> = { lg: 0, md: 1, sm: 2 }

const face = useTemplateRef<HTMLElement>('face')
const titleText = useTemplateRef<HTMLElement>('titleText')
const summaryEl = useTemplateRef<HTMLElement>('summaryEl')
const ownSize = computed(() => STARTS_AT[titleSize(props.title)])
const size = ref(ownSize.value)
// Meanwhile the content does not push the screen, to see the room there really is.
const isMeasuring = ref(false)
// Same as the line-clamp-4 class of the title.
const MAX_LINES = 4
// Such a title goes without padding below, or the tops of its fifth line would show there.
const isCut = ref(false)
// The lines of the summary that CSS left in view, so that the last one can end in an ellipsis.
const lines = ref<number>()

// The summary goes first, and CSS sees to that. If the rest does not fit either, the title shrinks.
async function fit() {
  lines.value = undefined
  isMeasuring.value = true
  for (size.value = ownSize.value; size.value < SIZES.length - 1; size.value++) {
    await nextTick()
    if (!face.value || face.value.scrollHeight <= face.value.clientHeight) break
  }
  isMeasuring.value = false
  await nextTick()
  if (titleText.value) isCut.value = titleText.value.getClientRects().length > MAX_LINES
  if (summaryEl.value) lines.value = countLines(summaryEl.value)
}

function countLines(el: HTMLElement): number | undefined {
  return Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight)) || undefined
}

watch(ownSize, fit)
onMounted(async () => {
  window.addEventListener('resize', fit)
  await fit()
  // The first card can be on screen before its font. jsdom has no document.fonts.
  await document.fonts?.ready
  fit()
})
onBeforeUnmount(() => window.removeEventListener('resize', fit))
</script>

<template>
  <article
    ref="face"
    class="flex grow basis-0 flex-col rounded-t-block bg-[var(--card-color,var(--color-lilac))] px-(--inset) pt-(--inset) transition-[background-color] duration-140 motion-reduce:transition-none @max-2xs:basis-auto"
    :class="{ 'min-h-0': isMeasuring }"
  >
    <p v-if="eyebrow" class="mb-3.5 font-semibold">{{ eyebrow }}</p>
    <!-- Without the padding, the clamp cuts the accents and tails that stick out of the line. -->
    <h2
      class="-mt-[0.08em] line-clamp-4 shrink-0 pt-[0.08em] text-3xl text-[length:min(var(--title),(100cqw-2*var(--inset))/var(--word))] font-bold"
      :class="[SIZES[size], { '-mb-[0.08em] pb-[0.08em]': !isCut }]"
      :style="{ '--word': wordWidth(title) }"
    >
      <span ref="titleText">{{ title }}</span>
    </h2>
    <slot />
    <!-- Only whole lines. The extra pixel makes up for the fractions the browser drops. -->
    <div
      v-if="summary"
      class="grid max-h-max min-h-0 grow basis-0 overflow-hidden @max-2xs:basis-auto"
      :class="$slots.default ? '[--air:1.125rem]' : '[--air:1.25rem]'"
    >
      <p
        ref="summaryEl"
        class="mt-(--air) line-clamp-[var(--lines,10)] max-h-[round(down,100%-var(--air)+1px,1lh)]"
        :style="{ '--lines': lines }"
      >
        {{ summary }}
      </p>
    </div>
    <slot name="after" />
    <!-- As tall as the half circle, so that no text reaches it. -->
    <div
      class="mt-auto flex shrink-0 items-end justify-end pt-4.5 pb-[calc(var(--inset)-2px)] @2xs:min-h-[calc(var(--half)+0.25rem)]"
    >
      <RouterLink v-if="to" :to="to" :aria-label="`Ver detalle de ${title}`" class="link"
        >Ver detalle</RouterLink
      >
    </div>
  </article>
</template>
