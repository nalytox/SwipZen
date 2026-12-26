<script setup lang="ts">
import AppButton from '../../../components/ui/AppButton.vue'
import HalvesFigure from '../../../components/ui/HalvesFigure.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'
import StatusLine from '../../../components/ui/StatusLine.vue'
import CandidatePage from '../CandidatePage.vue'
import { formatDate } from '../format'
import { SAMPLE_APPLICATIONS } from '../sample'
import { useComingSoon } from '../useComingSoon'

const comingSoon = useComingSoon()

// The ones that wait for the candidate go first, as blocks.
const accepted = SAMPLE_APPLICATIONS.filter(({ status }) => status === 'ACCEPTED')
const others = SAMPLE_APPLICATIONS.filter(({ status }) => status !== 'ACCEPTED')
</script>

<template>
  <CandidatePage title="Postulaciones">
    <ul class="flex flex-col gap-3.5">
      <li v-for="application in accepted" :key="application.id">
        <SplitCard as="article">
          <div class="flex items-start justify-between gap-4">
            <p class="font-semibold">Te toca a ti</p>
            <HalvesFigure them="full" you="full" tone="on-lilac" class="h-auto w-12" />
          </div>
          <h2 class="mt-4 mb-2 text-xl text-[length:min(var(--text-xl),(100cqw-3rem)/7)] font-bold">
            Le interesas a {{ application.jobOffer.companyName }}
          </h2>
          <p>{{ application.jobOffer.title }}</p>
          <p class="mt-3.5">Confirma el Match para que ambos vean sus datos de contacto.</p>
          <p class="mt-3.5 text-sm">Enviada el {{ formatDate(application.submittedAt) }}</p>
          <template #actions>
            <AppButton variant="secondary" @click="comingSoon">Declinar</AppButton>
            <AppButton @click="comingSoon">Confirmar Match</AppButton>
          </template>
        </SplitCard>
      </li>
    </ul>

    <ul class="flex flex-col gap-7.5 px-2 pt-7.5 lg:px-0">
      <li v-for="application in others" :key="application.id">
        <StatusLine :status="application.status" :name="application.jobOffer.companyName">
          <h2 class="text-[1.0625rem]/[1.2] font-semibold tracking-[-0.01em] wrap-break-word">
            {{ application.jobOffer.title }}
          </h2>
          <p class="mt-0.75 text-sm text-ink-muted">
            Enviada el {{ formatDate(application.submittedAt) }}
          </p>
        </StatusLine>
      </li>
    </ul>
  </CandidatePage>
</template>
