<script setup lang="ts">
import { computed } from 'vue'
import AppCard from '../../../components/ui/AppCard.vue'
import CandidatePage from '../CandidatePage.vue'
import { formatSalary, MODALITY_LABELS } from '../format'
import LinkButton from '../LinkButton.vue'
import { findSampleOffer } from '../sample'
import OfferNotFound from './OfferNotFound.vue'

const props = defineProps<{ id: string }>()

const offer = computed(() => findSampleOffer(props.id))

const facts = computed(() => {
  if (!offer.value) return []
  const { location, modality, contractType, category } = offer.value
  return [
    { label: 'Sueldo', value: formatSalary(offer.value) },
    { label: 'Lugar', value: location },
    { label: 'Modalidad', value: MODALITY_LABELS[modality] },
    { label: 'Contrato', value: contractType },
    { label: 'Categoría', value: category },
  ]
})

const sections = computed(() => {
  if (!offer.value) return []
  const { sectionExperience, sectionProfile, sectionResponsibilities, sectionBenefits } =
    offer.value
  return [
    { title: 'Experiencia', text: sectionExperience },
    { title: 'Perfil', text: sectionProfile },
    { title: 'Funciones', text: sectionResponsibilities },
    { title: 'Qué ofrecemos', text: sectionBenefits },
  ].filter((section) => section.text !== null)
})
</script>

<template>
  <CandidatePage :title="offer?.title ?? 'Detalle de la oferta'" :description="offer?.companyName">
    <template v-if="offer">
      <AppCard>
        <p class="text-sm leading-relaxed text-ink">{{ offer.summary }}</p>
        <dl class="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm">
          <div v-for="fact in facts" :key="fact.label" class="min-w-0 first:col-span-2">
            <dt class="text-ink-muted">{{ fact.label }}</dt>
            <dd class="font-semibold wrap-break-word text-ink">{{ fact.value }}</dd>
          </div>
        </dl>
      </AppCard>

      <AppCard class="flex flex-col gap-5">
        <section v-for="section in sections" :key="section.title">
          <h2 class="font-semibold text-ink">{{ section.title }}</h2>
          <p class="mt-1 text-sm leading-relaxed whitespace-pre-line text-ink-muted">
            {{ section.text }}
          </p>
        </section>
      </AppCard>

      <AppCard as="section">
        <h2 class="font-semibold text-ink">Sobre {{ offer.employer.companyName }}</h2>
        <p v-if="offer.employer.city" class="text-sm text-ink-muted">{{ offer.employer.city }}</p>
        <p v-if="offer.employer.description" class="mt-2 text-sm leading-relaxed text-ink-muted">
          {{ offer.employer.description }}
        </p>
      </AppCard>

      <div class="flex flex-col gap-2 sm:flex-row-reverse sm:justify-start">
        <LinkButton :to="{ name: 'candidate.apply', params: { id: offer.id } }">
          Postular
        </LinkButton>
        <RouterLink
          :to="{ name: 'candidate.home' }"
          class="inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
        >
          Volver al mazo
        </RouterLink>
      </div>
    </template>
    <OfferNotFound v-else />
  </CandidatePage>
</template>
