<script setup lang="ts">
import AppBadge from '../../../components/ui/AppBadge.vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import CandidatePage from '../CandidatePage.vue'
import { MODALITY_LABELS } from '../format'
import LinkButton from '../LinkButton.vue'
import { SAMPLE_PENDING } from '../sample'
import { useComingSoon } from '../useComingSoon'

const comingSoon = useComingSoon()
</script>

<template>
  <CandidatePage
    title="Por completar"
    description="Ofertas que te interesaron y a las que todavía no postulas."
  >
    <ul class="flex flex-col gap-3">
      <li v-for="{ offer, isOpen } in SAMPLE_PENDING" :key="offer.id">
        <AppCard as="article">
          <h2 class="font-semibold wrap-break-word text-ink">{{ offer.title }}</h2>
          <p class="text-sm text-ink-muted">{{ offer.companyName }}</p>
          <p class="mt-1 text-sm text-ink-muted">
            {{ offer.location }} · {{ MODALITY_LABELS[offer.modality] }}
          </p>
          <AppBadge v-if="!isOpen" class="mt-3">Ya no está disponible</AppBadge>
          <div class="mt-4 flex flex-wrap gap-2">
            <LinkButton
              v-if="isOpen"
              :to="{ name: 'candidate.apply', params: { id: offer.id } }"
              :aria-label="`Continuar con ${offer.title}`"
            >
              Continuar
            </LinkButton>
            <AppButton
              variant="secondary"
              :aria-label="`Descartar ${offer.title}`"
              @click="comingSoon"
            >
              Descartar
            </AppButton>
          </div>
        </AppCard>
      </li>
    </ul>
  </CandidatePage>
</template>
