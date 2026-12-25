<script setup lang="ts">
import { computed } from 'vue'
import SwipeDeck from '../../../components/swipe/SwipeDeck.vue'
import EmptyState from '../../../components/ui/EmptyState.vue'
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
  <div class="mx-auto flex w-full max-w-md flex-col gap-4">
    <header>
      <h1 class="text-2xl font-bold text-ink">Postulantes</h1>
      <p v-if="job" class="mt-1 text-sm text-ink-muted">{{ job.title }}</p>
    </header>
    <SampleNotice />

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
          <RouterLink
            :to="{ name: 'employer.home' }"
            class="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 underline decoration-brand-300 hover:decoration-current"
          >
            Volver a mis ofertas
          </RouterLink>
        </EmptyState>
      </template>
    </SwipeDeck>

    <EmptyState
      v-else
      title="No encontramos esta oferta"
      description="Puede que ya no exista o que el enlace esté mal."
    >
      <RouterLink
        :to="{ name: 'employer.home' }"
        class="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 underline decoration-brand-300 hover:decoration-current"
      >
        Volver a mis ofertas
      </RouterLink>
    </EmptyState>
  </div>
</template>
