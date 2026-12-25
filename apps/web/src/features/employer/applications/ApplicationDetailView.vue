<script setup lang="ts">
import type { ApplicationStatus } from '@swipzen/shared/common'
import { computed } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import EmptyState from '../../../components/ui/EmptyState.vue'
import PaperEmblem from '../../../components/ui/PaperEmblem.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import StatusBadge from '../../../components/ui/StatusBadge.vue'
import { useToast } from '../../../composables/useToast'
import { formatDay, formatPlace } from '../format'
import { SAMPLE_APPLICANTS } from '../sample'

// D-008: after a rejection or a withdrawal the employer can no longer see the CV.
const RESUME_STATUSES: ApplicationStatus[] = ['PENDING', 'ACCEPTED', 'MATCH']

const props = defineProps<{ id: string }>()

const { show } = useToast()

const application = computed(() => SAMPLE_APPLICANTS.find((item) => item.id === props.id))
const name = computed(() => {
  const candidate = application.value?.candidate
  return candidate ? `${candidate.firstName} ${candidate.lastName}` : ''
})

// Plain dates have no time zone: without UTC, the first day of a month shows as the previous one.
const monthFormat = new Intl.DateTimeFormat('es-419', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatPeriod(start: string, end: string | null) {
  const format = (date: string) => monthFormat.format(new Date(date))
  return `${format(start)} – ${end ? format(end) : 'actualidad'}`
}
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <h1 class="text-2xl font-bold text-ink">Detalle de postulación</h1>
    <SampleNotice />

    <AppCard v-if="application" class="divide-y divide-line *:py-6 *:first:pt-0 *:last:pb-0">
      <section>
        <div class="flex flex-wrap items-start gap-4 sm:gap-6">
          <PaperEmblem :seed="name" kind="person" class="size-20 sm:size-28" />
          <div class="max-w-full flex-1 basis-32">
            <StatusBadge :status="application.status" audience="EMPLOYER" />
            <h2 class="mt-1 text-xl font-bold text-ink">{{ name }}</h2>
            <p v-if="application.candidate.profession" class="mt-1 text-sm text-ink">
              {{ application.candidate.profession }}
            </p>
            <p class="text-sm text-ink-muted">
              {{
                formatPlace(
                  application.candidate.city,
                  application.candidate.region,
                  application.candidate.country,
                )
              }}
            </p>
            <p v-if="application.candidate.areaOfInterest" class="text-sm text-ink-muted">
              Área de interés: {{ application.candidate.areaOfInterest }}
            </p>
          </div>
        </div>
        <p v-if="application.candidate.bio" class="mt-5 max-w-prose text-base text-ink">
          {{ application.candidate.bio }}
        </p>
        <p v-if="application.candidate.skills.length > 0" class="mt-3 text-sm text-ink">
          <span class="text-ink-muted">Maneja</span> {{ application.candidate.skills.join(', ') }}.
        </p>
        <p class="mt-3 text-sm text-ink-muted">
          Postuló a
          <RouterLink
            :to="{ name: 'employer.applicants', params: { id: application.jobOffer.id } }"
            class="font-semibold text-brand-700 underline decoration-brand-300 hover:decoration-current"
            >{{ application.jobOffer.title }}</RouterLink
          >
          el {{ formatDay(application.submittedAt) }}.
        </p>
        <AppButton
          v-if="RESUME_STATUSES.includes(application.status)"
          variant="secondary"
          class="mt-5"
          @click="show('Disponible pronto')"
        >
          Ver CV
        </AppButton>
      </section>

      <section>
        <h2 class="text-lg font-bold text-ink">Respuestas</h2>
        <dl class="mt-3 flex flex-col gap-3 text-base text-ink">
          <div
            v-for="{ questionId, questionText, answer } in application.answers"
            :key="questionId"
            class="flex items-baseline justify-between gap-6"
          >
            <dt class="min-w-0">{{ questionText }}</dt>
            <dd class="shrink-0 font-bold">{{ answer ? 'Sí' : 'No' }}</dd>
          </div>
        </dl>
      </section>

      <section>
        <h2 class="text-lg font-bold text-ink">Carta de interés</h2>
        <p
          v-if="application.coverLetter"
          class="mt-3 max-w-prose text-base whitespace-pre-line text-ink"
        >
          {{ application.coverLetter }}
        </p>
        <p v-else class="mt-2 text-sm text-ink-muted">No incluyó una carta.</p>
      </section>

      <section>
        <h2 class="text-lg font-bold text-ink">Experiencia</h2>
        <ul v-if="application.candidate.experiences.length > 0" class="mt-3 flex flex-col gap-5">
          <li v-for="experience in application.candidate.experiences" :key="experience.id">
            <h3 class="font-semibold text-ink">{{ experience.position }}</h3>
            <p class="text-sm text-ink-muted">
              {{ experience.company }},
              {{ formatPeriod(experience.startDate, experience.endDate) }}
            </p>
            <p v-if="experience.description" class="mt-1 max-w-prose text-base text-ink">
              {{ experience.description }}
            </p>
          </li>
        </ul>
        <p v-else class="mt-2 text-sm text-ink-muted">No agregó experiencia.</p>
      </section>

      <section>
        <h2 class="text-lg font-bold text-ink">Formación</h2>
        <ul v-if="application.candidate.educations.length > 0" class="mt-3 flex flex-col gap-5">
          <li v-for="education in application.candidate.educations" :key="education.id">
            <h3 class="font-semibold text-ink">{{ education.degree }}</h3>
            <p v-if="education.field" class="text-sm text-ink">{{ education.field }}</p>
            <p class="text-sm text-ink-muted">
              {{ education.institution }},
              {{ formatPeriod(education.startDate, education.endDate) }}
            </p>
          </li>
        </ul>
        <p v-else class="mt-2 text-sm text-ink-muted">No agregó formación.</p>
      </section>
    </AppCard>

    <EmptyState
      v-else
      title="No encontramos esta postulación"
      description="Puede que ya no exista o que el enlace esté mal."
    >
      <RouterLink
        :to="{ name: 'employer.home' }"
        class="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 underline decoration-brand-300 hover:decoration-current"
      >
        Volver a mis ofertas
      </RouterLink>
    </EmptyState>
  </div>
</template>
