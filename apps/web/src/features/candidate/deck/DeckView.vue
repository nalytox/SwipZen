<script setup lang="ts">
import SwipeDeck from '../../../components/swipe/SwipeDeck.vue'
import EmptyState from '../../../components/ui/EmptyState.vue'
import CandidatePage from '../CandidatePage.vue'
import { SAMPLE_DECK } from '../sample'
import OfferCard from './OfferCard.vue'
</script>

<template>
  <CandidatePage title="Ofertas para ti" class="max-w-md!">
    <SwipeDeck :items="SAMPLE_DECK" label="Mazo de ofertas">
      <template #card="{ item }">
        <div class="relative h-full">
          <OfferCard :offer="item" />
          <RouterLink
            :to="{ name: 'candidate.offer', params: { id: item.id } }"
            :aria-label="`Ver detalle de ${item.title}`"
            class="absolute top-3 right-3 inline-flex min-h-11 items-center rounded-full bg-surface-raised px-4 text-sm font-semibold text-brand-700 shadow-card hover:bg-brand-50"
          >
            Ver detalle
          </RouterLink>
        </div>
      </template>
      <template #empty>
        <EmptyState
          title="No quedan ofertas"
          description="Ya revisaste todas las ofertas disponibles. Vuelve más tarde para ver nuevas."
        />
      </template>
    </SwipeDeck>
  </CandidatePage>
</template>
