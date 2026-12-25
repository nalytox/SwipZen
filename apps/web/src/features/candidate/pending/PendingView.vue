<script setup lang="ts">
import AppButton from '../../../components/ui/AppButton.vue'
import LinkButton from '../../../components/ui/LinkButton.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'
import CandidatePage from '../CandidatePage.vue'
import { MODALITY_LABELS } from '../format'
import { SAMPLE_PENDING } from '../sample'
import { useComingSoon } from '../useComingSoon'

const comingSoon = useComingSoon()
</script>

<template>
  <CandidatePage title="Por completar" description="Te interesaron y todavía no postulas.">
    <ul class="flex flex-col gap-3.5">
      <li v-for="{ offer, isOpen } in SAMPLE_PENDING" :key="offer.id">
        <SplitCard v-if="isOpen" as="article">
          <h2 class="text-xl text-[length:min(var(--text-xl),(100cqw-3rem)/7)] font-bold">
            {{ offer.title }}
          </h2>
          <p class="mt-3">{{ offer.companyName }}</p>
          <p>{{ MODALITY_LABELS[offer.modality] }} en {{ offer.location }}</p>
          <template #actions>
            <AppButton
              variant="secondary"
              :aria-label="`Descartar ${offer.title}`"
              @click="comingSoon"
            >
              Descartar
            </AppButton>
            <LinkButton
              :to="{ name: 'candidate.apply', params: { id: offer.id } }"
              :aria-label="`Postular a ${offer.title}`"
            >
              Postular
            </LinkButton>
          </template>
        </SplitCard>
        <SplitCard v-else as="article" tone="soft">
          <h2 class="text-lg font-semibold">{{ offer.title }}</h2>
          <p class="mt-1.25 text-sm text-ink-muted">
            {{ offer.companyName }}. Ya no está disponible.
          </p>
          <template #actions>
            <AppButton
              variant="secondary"
              :aria-label="`Quitar de la lista ${offer.title}`"
              @click="comingSoon"
            >
              Quitar de la lista
            </AppButton>
          </template>
        </SplitCard>
      </li>
    </ul>
  </CandidatePage>
</template>
