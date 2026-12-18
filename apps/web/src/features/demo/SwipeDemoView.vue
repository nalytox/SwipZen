<script setup lang="ts">
import type { JobOfferCard } from '@swipzen/shared/common'
import { nextTick, ref, useTemplateRef } from 'vue'
import SwipeDeck from '../../components/swipe/SwipeDeck.vue'
import AppButton from '../../components/ui/AppButton.vue'
import AppIcon from '../../components/ui/AppIcon.vue'
import EmptyState from '../../components/ui/EmptyState.vue'
import DemoOfferCard from './DemoOfferCard.vue'
import { DEMO_OFFERS } from './demoOffers'

const offers = ref<JobOfferCard[]>([...DEMO_OFFERS])
const liked = ref(0)
const deck = useTemplateRef<{ focus: () => void }>('deck')

async function restart() {
  offers.value = [...DEMO_OFFERS]
  liked.value = 0
  // The restart button disappears with the empty state, so focus goes back to the deck.
  await nextTick()
  deck.value?.focus()
}
</script>

<template>
  <main class="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 bg-surface px-4 pt-6 pb-10">
    <header class="flex items-end justify-between gap-4">
      <div>
        <p class="text-xs font-semibold tracking-wider text-brand-600 uppercase">Demo del mazo</p>
        <h1 class="text-2xl font-bold text-ink">Ofertas para ti</h1>
      </div>
      <p
        class="flex shrink-0 items-center gap-1.5 rounded-full bg-accept-soft px-3 py-1.5 text-sm font-semibold text-accept"
        aria-live="polite"
      >
        <AppIcon name="heart" :size="16" />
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
        <DemoOfferCard :offer="item" />
      </template>
      <template #empty>
        <EmptyState
          title="No quedan ofertas"
          description="Ya revisaste todo el mazo de demostración. Puedes empezar de nuevo."
        >
          <template #icon>
            <span
              class="mb-2 grid size-14 place-items-center rounded-full bg-brand-50 text-brand-600"
            >
              <AppIcon name="cards" :size="28" />
            </span>
          </template>
          <AppButton @click="restart">Reiniciar</AppButton>
        </EmptyState>
      </template>
    </SwipeDeck>

    <p class="text-center text-xs text-ink-muted">
      Desliza la tarjeta, usa los botones o las flechas del teclado.
    </p>
  </main>
</template>
