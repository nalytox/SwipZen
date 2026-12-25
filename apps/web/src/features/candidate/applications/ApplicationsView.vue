<script setup lang="ts">
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import StatusBadge from '../../../components/ui/StatusBadge.vue'
import CandidatePage from '../CandidatePage.vue'
import { formatDate } from '../format'
import { SAMPLE_APPLICATIONS } from '../sample'
import { useComingSoon } from '../useComingSoon'

const comingSoon = useComingSoon()
</script>

<template>
  <CandidatePage title="Mis postulaciones">
    <ul class="flex flex-col gap-3">
      <li v-for="application in SAMPLE_APPLICATIONS" :key="application.id">
        <AppCard as="article">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="font-semibold wrap-break-word text-ink">
                {{ application.jobOffer.title }}
              </h2>
              <p class="text-sm text-ink-muted">{{ application.jobOffer.companyName }}</p>
            </div>
            <StatusBadge :status="application.status" class="shrink-0" />
          </div>
          <p class="mt-2 text-xs text-ink-muted">
            Enviada el {{ formatDate(application.submittedAt) }}
          </p>

          <div v-if="application.status === 'ACCEPTED'" class="mt-4 rounded-xl bg-accept-soft p-4">
            <p class="font-semibold text-ink">
              ¡Le interesas a {{ application.jobOffer.companyName }}!
            </p>
            <p class="mt-1 text-sm text-ink">
              Confirma el Match para que ambos vean sus datos de contacto.
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <AppButton @click="comingSoon">Confirmar Match</AppButton>
              <AppButton variant="secondary" @click="comingSoon">Declinar</AppButton>
            </div>
          </div>
        </AppCard>
      </li>
    </ul>
  </CandidatePage>
</template>
