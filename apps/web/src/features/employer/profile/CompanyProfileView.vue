<script setup lang="ts">
import AppCard from '../../../components/ui/AppCard.vue'
import PaperEmblem from '../../../components/ui/PaperEmblem.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { formatPlace } from '../format'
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

    <AppCard class="divide-y divide-line *:py-6 *:first:pt-0 *:last:pb-0">
      <section>
        <div class="flex flex-wrap items-center gap-4 sm:gap-6">
          <PaperEmblem :seed="company.companyName" own class="size-20 sm:size-28" />
          <div class="max-w-full flex-1 basis-32">
            <h2 class="text-xl font-bold text-ink">{{ company.companyName }}</h2>
            <p class="mt-1 text-sm text-ink-muted">
              {{ formatPlace(company.city, company.country) }}
            </p>
          </div>
        </div>
        <p v-if="company.description" class="mt-5 max-w-prose text-base text-ink">
          {{ company.description }}
        </p>
      </section>

      <section>
        <h2 class="text-lg font-bold text-ink">Contacto</h2>
        <p class="mt-1 text-sm text-ink-muted">
          El email y el teléfono solo los ven las personas con las que haces Match.
        </p>
        <dl class="mt-4 flex flex-col gap-3">
          <div v-for="{ label, value } in contact" :key="label">
            <dt class="text-sm text-ink-muted">{{ label }}</dt>
            <dd class="font-semibold break-words text-ink">{{ value ?? 'Sin completar' }}</dd>
          </div>
        </dl>
      </section>
    </AppCard>
  </div>
</template>
