<script setup lang="ts">
import { computed } from 'vue'
import CandidatePage from '../CandidatePage.vue'
import OfferNotFound from '../deck/OfferNotFound.vue'
import { findSampleOffer } from '../sample'
import ApplyWizard from './ApplyWizard.vue'

const props = defineProps<{ id: string }>()

const offer = computed(() => findSampleOffer(props.id))
</script>

<template>
  <CandidatePage
    title="Postular"
    :description="offer ? `${offer.title}, en ${offer.companyName}` : undefined"
  >
    <!-- The key drops the answers of the previous offer if only the id in the URL changes. -->
    <ApplyWizard v-if="offer" :key="offer.id" :offer="offer" />
    <OfferNotFound v-else />
  </CandidatePage>
</template>
