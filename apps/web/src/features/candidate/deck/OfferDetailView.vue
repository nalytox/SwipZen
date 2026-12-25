<script setup lang="ts">
import { computed } from 'vue'
import LinkButton from '../../../components/ui/LinkButton.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'
import CandidatePage from '../CandidatePage.vue'
import { formatSalary, MODALITY_LABELS } from '../format'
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
      <SplitCard>
        <p>{{ offer.summary }}</p>
        <dl class="mt-5 grid gap-4 @min-[18rem]:grid-cols-2">
          <div v-for="fact in facts" :key="fact.label" class="min-w-0 first:col-span-full">
            <dt class="text-xs">{{ fact.label }}</dt>
            <dd class="font-semibold wrap-break-word">{{ fact.value }}</dd>
          </div>
        </dl>
        <template #actions>
          <LinkButton :to="{ name: 'candidate.apply', params: { id: offer.id } }">
            Postular
          </LinkButton>
        </template>
      </SplitCard>

      <div class="flex flex-col items-start gap-6 px-6 pt-6.5 leading-[1.55] lg:px-0">
        <section v-for="section in sections" :key="section.title">
          <h2 class="mb-2 text-lg font-semibold">{{ section.title }}</h2>
          <p class="whitespace-pre-line">{{ section.text }}</p>
        </section>
        <section>
          <h2 class="mb-2 text-lg font-semibold">Sobre {{ offer.employer.companyName }}</h2>
          <p v-if="offer.employer.city" class="text-ink-muted">{{ offer.employer.city }}</p>
          <p v-if="offer.employer.description">{{ offer.employer.description }}</p>
        </section>
        <RouterLink :to="{ name: 'candidate.home' }" class="link mt-2"
          >Volver a explorar</RouterLink
        >
      </div>
    </template>
    <OfferNotFound v-else />
  </CandidatePage>
</template>
