<script setup lang="ts">
import type { JobOfferCard } from '@swipzen/shared/common'
import PaperEmblem from '../../../components/ui/PaperEmblem.vue'
import { formatSalary, MODALITY_LABELS } from '../format'

defineProps<{ offer: JobOfferCard }>()
</script>

<template>
  <article class="sheet h-full">
    <PaperEmblem :seed="offer.companyName" class="h-[clamp(9rem,25dvh,14rem)] w-full" />

    <div class="px-5 pt-5 pb-6">
      <h2 class="text-xl font-bold text-ink">{{ offer.title }}</h2>
      <p class="mt-1.5 text-sm text-ink-muted">{{ offer.companyName }}, {{ offer.location }}</p>
      <p class="mt-3 text-lg font-semibold text-ink tabular-nums">{{ formatSalary(offer) }}</p>
      <p class="mt-1 text-sm text-ink">
        {{ MODALITY_LABELS[offer.modality] }}, {{ offer.contractType.toLowerCase() }}.
        {{ offer.category }}.
      </p>
      <p class="mt-3 line-clamp-3 text-sm text-ink-muted">{{ offer.summary }}</p>
    </div>
  </article>
</template>
