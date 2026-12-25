<script setup lang="ts">
import type { ApplicationForEmployer } from '@swipzen/shared/common'
import { computed } from 'vue'
import PaperEmblem from '../../../components/ui/PaperEmblem.vue'
import { formatPlace } from '../format'

const props = defineProps<{ application: ApplicationForEmployer }>()

const candidate = computed(() => props.application.candidate)
const name = computed(() => `${candidate.value.firstName} ${candidate.value.lastName}`)
const place = computed(() => formatPlace(candidate.value.city, candidate.value.country))
</script>

<template>
  <article class="sheet flex h-full flex-col">
    <div class="flex flex-wrap items-end bg-brand-200">
      <PaperEmblem :seed="name" kind="person" class="size-32" />
      <div class="max-w-full flex-1 basis-32 px-5 py-4">
        <h2 class="text-xl font-bold text-ink">{{ name }}</h2>
        <p v-if="candidate.profession" class="mt-1 text-sm text-ink">{{ candidate.profession }}</p>
      </div>
    </div>

    <div class="flex flex-1 flex-col gap-3 px-5 pt-5 pb-3">
      <p v-if="place" class="text-sm text-ink-muted">{{ place }}</p>
      <p v-if="candidate.bio" class="line-clamp-4 text-base text-ink">{{ candidate.bio }}</p>
      <p v-if="candidate.skills.length > 0" class="text-sm text-ink">
        <span class="text-ink-muted">Maneja</span> {{ candidate.skills.join(', ') }}.
      </p>

      <RouterLink
        :to="{ name: 'employer.application', params: { id: application.id } }"
        class="mt-auto inline-flex min-h-11 items-center self-start text-sm font-semibold text-brand-700 underline decoration-brand-300 hover:decoration-current"
      >
        Ver detalle
      </RouterLink>
    </div>
  </article>
</template>
