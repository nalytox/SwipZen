<script setup lang="ts">
import { computed } from 'vue'
import SwipeDeck from '../../../components/swipe/SwipeDeck.vue'
import EmptyState from '../../../components/ui/EmptyState.vue'
import LinkButton from '../../../components/ui/LinkButton.vue'
import PageHeader from '../../../components/ui/PageHeader.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { SAMPLE_APPLICANTS, SAMPLE_JOBS } from '../sample'
import ApplicantCard from './ApplicantCard.vue'

const props = defineProps<{ id: string }>()

const job = computed(() => SAMPLE_JOBS.find((item) => item.id === props.id))
const pending = computed(() =>
  SAMPLE_APPLICANTS.filter((a) => a.jobOffer.id === props.id && a.status === 'PENDING'),
)
</script>

<template>
  <div class="mx-auto flex w-full max-w-[28.5rem] flex-1 flex-col">
    <PageHeader compact title="Postulantes" />
    <SwipeDeck
      v-if="job"
      :items="pending"
      :label="`Postulantes de ${job.title}`"
      accept-label="Aceptar"
      reject-label="Rechazar"
    >
      <template #card="{ item }">
        <ApplicantCard :application="item" />
      </template>
      <template #empty>
        <EmptyState
          title="No quedan postulantes por revisar"
          description="Cuando alguien más postule a esta oferta, aparecerá aquí."
        >
          <LinkButton :to="{ name: 'employer.home' }">Volver a mis ofertas</LinkButton>
        </EmptyState>
      </template>
    </SwipeDeck>
    <EmptyState
      v-else
      title="No encontramos esta oferta"
      description="Puede que ya no exista o que el enlace esté mal."
    >
      <LinkButton :to="{ name: 'employer.home' }">Volver a mis ofertas</LinkButton>
    </EmptyState>
    <!-- Without height, so it takes none from the card. On a short phone it is further down. -->
    <div class="h-0">
      <SampleNotice class="pt-3 max-lg:pb-menu" />
    </div>
  </div>
</template>
