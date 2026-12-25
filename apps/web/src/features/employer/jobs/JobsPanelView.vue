<script setup lang="ts">
import type { ApplicationStatus, JobStatus } from '@swipzen/shared/common'
import AppBadge, { type BadgeTone } from '../../../components/ui/AppBadge.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { SAMPLE_JOBS } from '../sample'

const JOB_STATUS: Record<JobStatus, { label: string; tone: BadgeTone }> = {
  DRAFT: { label: 'Borrador', tone: 'neutral' },
  ACTIVE: { label: 'Activa', tone: 'accept' },
  PAUSED: { label: 'Pausada', tone: 'warning' },
  CLOSED: { label: 'Cerrada', tone: 'reject' },
}

const COUNTS: { status: ApplicationStatus; label: string }[] = [
  { status: 'PENDING', label: 'Pendientes' },
  { status: 'ACCEPTED', label: 'Aceptadas' },
  { status: 'REJECTED', label: 'Rechazadas' },
  { status: 'WITHDRAWN', label: 'Retiradas' },
  { status: 'MATCH', label: 'Matches' },
]
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <header class="flex items-center justify-between gap-4">
      <h1 class="text-2xl font-bold text-ink">Ofertas</h1>
      <RouterLink
        :to="{ name: 'employer.job.new' }"
        class="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        Nueva oferta
      </RouterLink>
    </header>
    <SampleNotice />

    <ul class="flex flex-col gap-4">
      <AppCard v-for="job in SAMPLE_JOBS" :key="job.id" as="li">
        <div class="flex items-start justify-between gap-3">
          <h2 class="text-lg leading-tight font-semibold text-ink">{{ job.title }}</h2>
          <AppBadge :tone="JOB_STATUS[job.status].tone" class="shrink-0">
            {{ JOB_STATUS[job.status].label }}
          </AppBadge>
        </div>

        <dl class="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
          <div
            v-for="{ status, label } in COUNTS"
            :key="status"
            class="flex flex-col-reverse rounded-xl bg-surface px-2 py-2 text-center"
          >
            <dt class="text-xs text-ink-muted">{{ label }}</dt>
            <dd class="text-lg font-bold text-ink">{{ job.counts[status] }}</dd>
          </div>
        </dl>

        <RouterLink
          :to="{ name: 'employer.applicants', params: { id: job.id } }"
          class="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 hover:underline"
        >
          Ver postulantes<span class="sr-only"> de {{ job.title }}</span>
        </RouterLink>
      </AppCard>
    </ul>
  </div>
</template>
