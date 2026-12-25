<script setup lang="ts">
import type { ApplicationForEmployer } from '@swipzen/shared/common'
import { computed } from 'vue'
import { formatPlace, initials } from '../format'

const props = defineProps<{ application: ApplicationForEmployer }>()

const candidate = computed(() => props.application.candidate)
const name = computed(() => `${candidate.value.firstName} ${candidate.value.lastName}`)
const place = computed(() => formatPlace(candidate.value.city, candidate.value.country))
</script>

<template>
  <article
    class="flex h-full flex-col overflow-hidden rounded-card border border-line/60 bg-surface-raised shadow-card"
  >
    <div class="relative h-24 shrink-0 bg-linear-to-br from-brand-500 to-brand-700 sm:h-32">
      <span
        class="absolute -bottom-7 left-5 grid size-14 place-items-center rounded-2xl border-4 border-surface-raised bg-surface-raised text-lg font-bold text-brand-700 shadow-card"
        aria-hidden="true"
        >{{ initials(name) }}</span
      >
    </div>

    <div class="flex flex-1 flex-col gap-3 px-5 pt-10 pb-3">
      <div>
        <h2 class="text-xl leading-tight font-bold text-ink">{{ name }}</h2>
        <p v-if="candidate.profession" class="mt-1 text-sm font-medium text-ink-muted">
          {{ candidate.profession }}
        </p>
        <p v-if="place" class="text-sm text-ink-muted">{{ place }}</p>
      </div>

      <ul class="flex flex-wrap gap-2 text-xs font-medium text-brand-700">
        <li
          v-for="skill in candidate.skills"
          :key="skill"
          class="rounded-full bg-brand-50 px-2.5 py-1"
        >
          {{ skill }}
        </li>
      </ul>

      <p v-if="candidate.bio" class="line-clamp-3 text-sm leading-relaxed text-ink-muted">
        {{ candidate.bio }}
      </p>

      <RouterLink
        :to="{ name: 'employer.application', params: { id: application.id } }"
        class="mt-auto inline-flex min-h-11 items-center self-start text-sm font-semibold text-brand-700 hover:underline"
      >
        Ver detalle
      </RouterLink>
    </div>
  </article>
</template>
