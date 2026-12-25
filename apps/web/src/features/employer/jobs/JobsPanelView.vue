<script setup lang="ts">
import type { ApplicationStatus, JobStatus } from '@swipzen/shared/common'
import AppBadge, { type BadgeTone } from '../../../components/ui/AppBadge.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import LinkButton from '../../../components/ui/LinkButton.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { SAMPLE_JOBS } from '../sample'

const JOB_STATUS: Record<JobStatus, { label: string; tone: BadgeTone }> = {
  DRAFT: { label: 'Borrador', tone: 'neutral' },
  ACTIVE: { label: 'Activa', tone: 'brand' },
  PAUSED: { label: 'Pausada', tone: 'neutral' },
  CLOSED: { label: 'Cerrada', tone: 'neutral' },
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
  <div class="mx-auto flex w-full max-w-4xl flex-col gap-4">
    <header class="flex items-center justify-between gap-4">
      <h1 class="text-2xl font-bold text-ink">Ofertas</h1>
      <LinkButton :to="{ name: 'employer.job.new' }">Nueva oferta</LinkButton>
    </header>
    <SampleNotice />

    <ul class="flex flex-col gap-3">
      <AppCard v-for="job in SAMPLE_JOBS" :key="job.id" as="li">
        <div class="flex items-start justify-between gap-3">
          <h2 class="text-lg font-bold text-ink">{{ job.title }}</h2>
          <AppBadge :tone="JOB_STATUS[job.status].tone" class="shrink-0">
            {{ JOB_STATUS[job.status].label }}
          </AppBadge>
        </div>

        <!-- Pending comes first and larger: it is the only count that asks for something. -->
        <dl class="mt-4 flex flex-wrap items-end gap-x-6 gap-y-2 text-sm text-ink-muted">
          <div
            v-for="{ status, label } in COUNTS"
            :key="status"
            class="flex flex-row-reverse items-baseline justify-end gap-1.5 first:w-full sm:first:w-auto"
          >
            <dt>{{ label }}</dt>
            <dd
              class="tabular-nums"
              :class="[
                { 'text-3xl font-bold': status === 'PENDING' },
                { 'font-semibold text-ink': job.counts[status] > 0 },
              ]"
            >
              {{ job.counts[status] }}
            </dd>
          </div>
        </dl>

        <RouterLink
          :to="{ name: 'employer.applicants', params: { id: job.id } }"
          class="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 underline decoration-brand-300 hover:decoration-current"
        >
          Ver postulantes<span class="sr-only"> de {{ job.title }}</span>
        </RouterLink>
      </AppCard>
    </ul>
  </div>
</template>
