<script setup lang="ts">
import AppCard from '../../../components/ui/AppCard.vue'
import PaperEmblem from '../../../components/ui/PaperEmblem.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { formatDay } from '../format'
import { SAMPLE_COMPANY, SAMPLE_MATCHES } from '../sample'
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <h1 class="text-2xl font-bold text-ink">Matches</h1>
    <SampleNotice />

    <ul class="flex flex-col gap-3">
      <AppCard
        v-for="match in SAMPLE_MATCHES"
        :key="match.id"
        as="li"
        class="flex flex-col gap-4 sm:flex-row sm:gap-6"
      >
        <!-- The two emblems cross only here: it is the drawing of a Match. -->
        <div class="isolate flex shrink-0 self-start">
          <PaperEmblem :seed="SAMPLE_COMPANY.companyName" own class="size-16 mix-blend-multiply" />
          <PaperEmblem
            :seed="match.counterpart.name"
            kind="person"
            class="mt-4 -ml-5 size-16 mix-blend-multiply"
          />
        </div>
        <div class="min-w-0 flex-1">
          <h2 class="text-lg font-bold text-ink">{{ match.counterpart.name }}</h2>
          <p class="mt-1 text-sm text-ink-muted">{{ match.jobOffer.title }}</p>
          <p class="text-sm text-ink-muted">Match desde el {{ formatDay(match.createdAt) }}</p>

          <div class="mt-2 flex flex-col items-start text-sm font-semibold text-brand-700">
            <a
              v-if="match.counterpartContact.email"
              :href="`mailto:${match.counterpartContact.email}`"
              class="inline-flex min-h-11 max-w-full items-center break-all underline decoration-brand-300 hover:decoration-current"
              >{{ match.counterpartContact.email }}</a
            >
            <a
              v-if="match.counterpartContact.phone"
              :href="`tel:${match.counterpartContact.phone.replaceAll(' ', '')}`"
              class="inline-flex min-h-11 items-center underline decoration-brand-300 hover:decoration-current"
              >{{ match.counterpartContact.phone }}</a
            >
          </div>
        </div>
      </AppCard>
    </ul>
  </div>
</template>
