<script setup lang="ts">
import { computed } from 'vue'
import { emblemFor, type EmblemKind, type EmblemPaper } from './emblem'

const props = withDefaults(
  // `own` is for the person looking at the screen: only lilac, because yellow is the other party.
  defineProps<{ seed: string; kind?: EmblemKind; own?: boolean }>(),
  { kind: 'company', own: false },
)

const emblem = computed(() => emblemFor(props.seed, props.kind))

const fills = computed<Record<EmblemPaper, string>>(() => ({
  ground: emblem.value.isLight ? 'fill-brand-100' : 'fill-brand-200',
  base: emblem.value.isLight ? 'fill-brand-200' : 'fill-brand-300',
  accent: props.own ? 'fill-brand-200' : 'fill-match',
  shade: 'fill-brand-300',
}))
</script>

<template>
  <svg
    viewBox="0 0 100 100"
    :preserveAspectRatio="kind === 'company' ? 'none' : 'xMidYMid slice'"
    class="isolate block shrink-0 bg-white"
    aria-hidden="true"
    focusable="false"
  >
    <g :transform="emblem.transform">
      <path
        v-for="layer in emblem.layers"
        :key="layer.d"
        :d="layer.d"
        fill-rule="evenodd"
        class="mix-blend-multiply"
        :class="fills[layer.paper]"
      />
    </g>
  </svg>
</template>
