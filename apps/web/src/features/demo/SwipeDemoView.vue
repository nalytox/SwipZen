<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'
import SwipeDeck from '../../components/swipe/SwipeDeck.vue'
import AppButton from '../../components/ui/AppButton.vue'
import EmptyState from '../../components/ui/EmptyState.vue'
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
  <main class="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 bg-surface px-4 pt-6 pb-10">
    <header class="flex items-end justify-between gap-4">
      <h1 class="text-2xl font-bold text-ink">Demo del mazo</h1>
      <p class="shrink-0 text-sm font-semibold text-ink" aria-live="polite">
        Te interesan: {{ liked }}
      </p>
    </header>

    <SwipeDeck
      ref="deck"
      :items="offers"
      label="Mazo de ofertas de demostración"
      @swipe-right="liked++"
    >
      <template #card="{ item }">
        <OfferCard :offer="item" />
      </template>
      <template #empty>
        <EmptyState
          title="No quedan ofertas"
          description="Ya revisaste todo el mazo de demostración. Puedes empezar de nuevo."
        >
          <AppButton @click="restart">Reiniciar</AppButton>
        </EmptyState>
      </template>
    </SwipeDeck>

    <p class="text-center text-xs text-ink-muted">
      Desliza la tarjeta, usa los botones o las flechas del teclado.
    </p>
  </main>
</template>
