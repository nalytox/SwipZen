<script setup lang="ts">
import { useTemplateRef } from 'vue'
import AppSpinner from '../../../components/ui/AppSpinner.vue'
import EmptyState from '../../../components/ui/EmptyState.vue'
import ErrorState from '../../../components/ui/ErrorState.vue'
import OfferSections from './OfferSections.vue'
import { useOffer } from './useOffer'

const props = defineProps<{ id: string }>()

const { offer, notFound, error, load } = useOffer(() => props.id)
const root = useTemplateRef<HTMLElement>('root')

// The button is about to go, so the focus waits here.
function retry() {
  root.value?.focus()
  void load()
}
</script>

<template>
  <section ref="root" aria-label="Detalle de la oferta" tabindex="-1" class="focus:outline-none">
    <OfferSections v-if="offer" :offer="offer" />
    <EmptyState
      v-else-if="notFound"
      title="No encontramos esta oferta"
      description="Puede que ya no esté publicada."
    />
    <ErrorState
      v-else-if="error"
      title="No pudimos cargar el detalle"
      :description="error"
      @retry="retry"
    />
    <div v-else class="flex justify-center py-12">
      <AppSpinner size="lg" label="Cargando el detalle" />
    </div>
  </section>
</template>
