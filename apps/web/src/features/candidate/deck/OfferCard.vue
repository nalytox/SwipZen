<script setup lang="ts">
import type { JobOfferCard } from '@swipzen/shared/common'
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import CardFace from '../../../components/swipe/CardFace.vue'
import { formatSalary, MODALITY_LABELS } from '../format'

const props = defineProps<{ offer: JobOfferCard; to?: RouteLocationRaw }>()

// Both are free text: a place may already say "Remoto", and only an adjective needs its noun.
const place = computed(() => {
  const { location, modality } = props.offer
  const label = MODALITY_LABELS[modality]
  return location.startsWith(label) ? location : `${label} en ${location}`
})
const contract = computed(() => {
  const { contractType } = props.offer
  const isAdjective = /^(indefinido|temporal|fijo)$/i.test(contractType)
  return isAdjective ? `Contrato ${contractType.toLowerCase()}` : contractType
})
</script>

<template>
  <CardFace :title="offer.title" :eyebrow="offer.companyName" :summary="offer.summary" :to="to">
    <!-- Only as big as "CLP 1.200.000" fits, or a very large text would break the number. -->
    <p
      class="mt-5 font-display text-lg text-[length:min(var(--text-lg),(100cqw-2*var(--inset))/7)] font-semibold text-balance [word-spacing:0.05em] lg:mt-6"
    >
      {{ formatSalary(offer) }}
    </p>
    <p class="mt-1.5">{{ place }}</p>
    <p>{{ contract }}</p>
  </CardFace>
</template>
