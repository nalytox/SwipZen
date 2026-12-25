<script lang="ts">
// sheet: that side already said yes. outline: its answer is missing. none: it is out.
export type PairSide = 'sheet' | 'outline' | 'none'
export type PairDistance = 'apart' | 'joined' | 'crossed'
</script>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ you: PairSide; them: PairSide; distance?: PairDistance }>(),
  { distance: 'apart' },
)

const POSITIONS: Record<PairDistance, [number, number]> = {
  apart: [1, 17],
  joined: [2, 16],
  crossed: [5, 13],
}

const sheets = computed(() => {
  const [yourX, theirX] = POSITIONS[props.distance]
  return [
    { side: props.you, x: yourX, fill: 'fill-brand-400', stroke: 'stroke-brand-600' },
    { side: props.them, x: theirX, fill: 'fill-match', stroke: 'stroke-warning' },
  ].filter(({ side }) => side !== 'none')
})
</script>

<template>
  <svg
    width="32"
    height="16"
    viewBox="0 0 32 16"
    class="isolate shrink-0"
    aria-hidden="true"
    focusable="false"
  >
    <template v-for="{ side, x, fill, stroke } in sheets" :key="x">
      <rect
        v-if="side === 'sheet'"
        :x="x"
        y="1"
        width="14"
        height="14"
        class="mix-blend-multiply"
        :class="fill"
      />
      <rect
        v-else
        :x="x + 0.75"
        y="1.75"
        width="12.5"
        height="12.5"
        fill="none"
        stroke-width="1.5"
        stroke-dasharray="2.6 2.2"
        :class="stroke"
      />
    </template>
  </svg>
</template>
