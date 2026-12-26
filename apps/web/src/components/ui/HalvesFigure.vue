<script lang="ts">
// full: that side already said yes. outline: its answer is missing. faded: it is out.
export type HalfState = 'full' | 'outline' | 'faded' | 'none'
</script>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    them: HalfState
    you: HalfState
    aligned?: boolean
    tone?: 'default' | 'on-lilac'
  }>(),
  { tone: 'default' },
)

const THEM = {
  default: { fill: 'fill-vivid', stroke: 'stroke-vivid' },
  'on-lilac': { fill: 'fill-white', stroke: 'stroke-white' },
}
const YOU = { fill: 'fill-ink', stroke: 'stroke-ink' }

const halves = computed(() => {
  const isAlone = props.them === 'none' || props.you === 'none'
  const isCentered = props.aligned || isAlone

  return [
    {
      state: props.them,
      x: isCentered ? 5 : 0,
      colors: THEM[props.tone],
      solid: 'M0 10a10 10 0 0 1 20 0z',
      line: 'M.8 9.9a9.2 9.2 0 0 1 18.4 0z',
    },
    {
      state: props.you,
      x: isCentered ? 5 : 10,
      colors: YOU,
      solid: 'M0 12h20a10 10 0 0 1-20 0z',
      line: 'M.8 12.1h18.4a9.2 9.2 0 0 1-18.4 0z',
    },
  ]
    .filter(({ state }) => state !== 'none')
    .map(({ state, x, colors, solid, line }) => {
      if (state === 'outline') {
        return { x, d: line, paint: ['fill-none', isAlone ? 'stroke-dim' : colors.stroke] }
      }
      return { x, d: solid, paint: state === 'faded' ? 'fill-lilac' : colors.fill }
    })
})
</script>

<template>
  <svg
    width="36"
    height="27"
    viewBox="0 0 30 22.5"
    stroke-width="1.6"
    stroke-linejoin="round"
    class="shrink-0"
    aria-hidden="true"
    focusable="false"
  >
    <path
      v-for="{ d, x, paint } in halves"
      :key="d"
      :d="d"
      :transform="`translate(${x})`"
      :class="paint"
    />
  </svg>
</template>
