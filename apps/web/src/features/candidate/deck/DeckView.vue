<script setup lang="ts">
import SwipeDeck from '../../../components/swipe/SwipeDeck.vue'
import EmptyState from '../../../components/ui/EmptyState.vue'
import PageHeader from '../../../components/ui/PageHeader.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { SAMPLE_DECK } from '../sample'
import OfferCard from './OfferCard.vue'
</script>

<template>
  <div class="mx-auto flex w-full max-w-[28.5rem] flex-1 flex-col">
    <PageHeader compact title="Ofertas para ti" />
    <SwipeDeck :items="SAMPLE_DECK" label="Ofertas">
      <template #card="{ item }">
        <OfferCard :offer="item" :to="{ name: 'candidate.offer', params: { id: item.id } }" />
      </template>
      <template #empty>
        <EmptyState
          title="Por ahora es todo"
          description="Cuando se publique una oferta nueva, la verás aquí."
        />
      </template>
    </SwipeDeck>
    <!-- Without height, so it takes none from the card. On a short phone it is further down. -->
    <div class="h-0">
      <SampleNotice class="pt-3 max-lg:pb-menu" />
    </div>
  </div>
</template>
