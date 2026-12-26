<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'
import SwipeDeck from '../../components/swipe/SwipeDeck.vue'
import AppButton from '../../components/ui/AppButton.vue'
import EmptyState from '../../components/ui/EmptyState.vue'
import PageHeader from '../../components/ui/PageHeader.vue'
import OfferCard from '../candidate/deck/OfferCard.vue'
import { DEMO_OFFERS } from './demoOffers'

const offers = [...DEMO_OFFERS]
const liked = ref(0)
const deck = useTemplateRef<{ focus: () => void; restore: (id: string) => void }>('deck')

async function restart() {
  for (const offer of offers) deck.value?.restore(offer.id)
  liked.value = 0
  // The restart button disappears with the empty state, so focus goes back to the deck.
  await nextTick()
  deck.value?.focus()
}
</script>

<template>
  <main class="mx-auto flex min-h-dvh w-full max-w-[30.5rem] flex-col px-4">
    <PageHeader compact title="Explorar">
      <p class="font-semibold" aria-live="polite">Te interesan: {{ liked }}</p>
    </PageHeader>

    <SwipeDeck ref="deck" :items="offers" label="Ofertas de demostración" @swipe-right="liked++">
      <template #card="{ item }">
        <OfferCard :offer="item" />
      </template>
      <template #empty>
        <EmptyState
          title="Por ahora es todo"
          description="Ya viste todas las ofertas de la demostración."
        >
          <AppButton @click="restart">Volver a empezar</AppButton>
        </EmptyState>
      </template>
    </SwipeDeck>

    <!-- As tall as the menu of the app, so that the card gets the same room here. -->
    <p
      class="mt-auto flex min-h-menu items-center justify-center text-center text-xs text-ink-muted"
    >
      Desliza la tarjeta, usa los botones o las flechas del teclado.
    </p>
  </main>
</template>
