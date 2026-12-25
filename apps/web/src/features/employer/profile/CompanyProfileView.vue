<script setup lang="ts">
import AppCard from '../../../components/ui/AppCard.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { formatPlace, initials } from '../format'
import { SAMPLE_COMPANY } from '../sample'

const company = SAMPLE_COMPANY
const contact = [
  { label: 'Email de contacto', value: company.contactEmail },
  { label: 'Teléfono', value: company.phone },
  { label: 'Sitio web', value: company.website },
]
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <h1 class="text-2xl font-bold text-ink">Perfil de empresa</h1>
    <SampleNotice />

    <AppCard as="section">
      <div class="flex items-center gap-4">
        <span
          class="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-lg font-bold text-brand-700"
          aria-hidden="true"
          >{{ initials(company.companyName) }}</span
        >
        <div class="min-w-0">
          <h2 class="text-xl leading-tight font-bold text-ink">{{ company.companyName }}</h2>
          <p class="text-sm text-ink-muted">{{ formatPlace(company.city, company.country) }}</p>
        </div>
      </div>
      <p v-if="company.description" class="mt-4 text-sm leading-relaxed text-ink">
        {{ company.description }}
      </p>
    </AppCard>

    <AppCard as="section">
      <h2 class="text-lg font-semibold text-ink">Contacto</h2>
      <p class="mt-1 text-sm text-ink-muted">
        El email y el teléfono solo los ven las personas con las que haces Match.
      </p>
      <dl class="mt-4 flex flex-col gap-3 text-sm">
        <div v-for="{ label, value } in contact" :key="label">
          <dt class="text-ink-muted">{{ label }}</dt>
          <dd class="font-medium break-words text-ink">{{ value ?? 'Sin completar' }}</dd>
        </div>
      </dl>
    </AppCard>
  </div>
</template>
