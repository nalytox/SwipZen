<script setup lang="ts">
import AppCard from '../../../components/ui/AppCard.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { formatDay, initials } from '../format'
import { SAMPLE_MATCHES } from '../sample'
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <h1 class="text-2xl font-bold text-ink">Matches</h1>
    <SampleNotice />

    <ul class="flex flex-col gap-4">
      <AppCard v-for="match in SAMPLE_MATCHES" :key="match.id" as="li" class="flex gap-4">
        <span
          class="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 font-bold text-brand-700"
          aria-hidden="true"
          >{{ initials(match.counterpart.name) }}</span
        >
        <div class="min-w-0 flex-1">
          <h2 class="text-lg leading-tight font-semibold text-ink">
            {{ match.counterpart.name }}
          </h2>
          <p class="mt-1 text-sm text-ink-muted">{{ match.jobOffer.title }}</p>
          <p class="text-sm text-ink-muted">Match desde el {{ formatDay(match.createdAt) }}</p>

          <div class="mt-2 flex flex-col items-start text-sm font-semibold text-brand-700">
            <a
              v-if="match.counterpartContact.email"
              :href="`mailto:${match.counterpartContact.email}`"
              class="inline-flex min-h-11 max-w-full items-center break-all hover:underline"
              >{{ match.counterpartContact.email }}</a
            >
            <a
              v-if="match.counterpartContact.phone"
              :href="`tel:${match.counterpartContact.phone.replaceAll(' ', '')}`"
              class="inline-flex min-h-11 items-center hover:underline"
              >{{ match.counterpartContact.phone }}</a
            >
          </div>
        </div>
      </AppCard>
    </ul>
  </div>
</template>
