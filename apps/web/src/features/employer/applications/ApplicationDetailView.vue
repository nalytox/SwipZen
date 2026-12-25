<script setup lang="ts">
import type { ApplicationStatus } from '@swipzen/shared/common'
import { computed } from 'vue'
import AppBadge from '../../../components/ui/AppBadge.vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import EmptyState from '../../../components/ui/EmptyState.vue'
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

    <template v-if="application">
      <AppCard as="section" class="flex flex-col gap-3">
        <div class="flex items-start justify-between gap-3">
          <h2 class="text-xl leading-tight font-bold text-ink">
            {{ application.candidate.firstName }} {{ application.candidate.lastName }}
          </h2>
          <StatusBadge :status="application.status" audience="EMPLOYER" class="shrink-0" />
        </div>
        <div class="text-sm text-ink-muted">
          <p v-if="application.candidate.profession" class="font-medium">
            {{ application.candidate.profession }}
          </p>
          <p>
            {{
              formatPlace(
                application.candidate.city,
                application.candidate.region,
                application.candidate.country,
              )
            }}
          </p>
          <p v-if="application.candidate.areaOfInterest">
            Área de interés: {{ application.candidate.areaOfInterest }}
          </p>
        </div>
        <p v-if="application.candidate.bio" class="text-sm leading-relaxed text-ink">
          {{ application.candidate.bio }}
        </p>
        <ul class="flex flex-wrap gap-2 text-xs font-medium text-brand-700">
          <li
            v-for="skill in application.candidate.skills"
            :key="skill"
            class="rounded-full bg-brand-50 px-2.5 py-1"
          >
            {{ skill }}
          </li>
        </ul>
        <p class="border-t border-line pt-3 text-sm text-ink-muted">
          Postuló a
          <RouterLink
            :to="{ name: 'employer.applicants', params: { id: application.jobOffer.id } }"
            class="font-semibold text-brand-700 hover:underline"
            >{{ application.jobOffer.title }}</RouterLink
          >
          el {{ formatDay(application.submittedAt) }}.
        </p>
        <AppButton
          v-if="RESUME_STATUSES.includes(application.status)"
          variant="secondary"
          class="sm:self-start"
          @click="show('Disponible pronto')"
        >
          Ver CV
        </AppButton>
      </AppCard>

      <AppCard as="section">
        <h2 class="text-lg font-semibold text-ink">Respuestas</h2>
        <ul class="mt-2 divide-y divide-line">
          <li
            v-for="{ questionId, questionText, answer } in application.answers"
            :key="questionId"
            class="flex items-center justify-between gap-4 py-3 text-sm text-ink"
          >
            {{ questionText }}
            <AppBadge :tone="answer ? 'accept' : 'neutral'" class="shrink-0">
              {{ answer ? 'Sí' : 'No' }}
            </AppBadge>
          </li>
        </ul>
      </AppCard>

      <AppCard as="section">
        <h2 class="text-lg font-semibold text-ink">Carta de interés</h2>
        <p
          v-if="application.coverLetter"
          class="mt-2 text-sm leading-relaxed whitespace-pre-line text-ink"
        >
          {{ application.coverLetter }}
        </p>
        <p v-else class="mt-2 text-sm text-ink-muted">No incluyó una carta.</p>
      </AppCard>

      <AppCard as="section">
        <h2 class="text-lg font-semibold text-ink">Experiencia</h2>
        <ul v-if="application.candidate.experiences.length > 0" class="mt-3 flex flex-col gap-4">
          <li v-for="experience in application.candidate.experiences" :key="experience.id">
            <h3 class="font-medium text-ink">{{ experience.position }}</h3>
            <p class="text-sm text-ink-muted">
              {{ experience.company }} ·
              {{ formatPeriod(experience.startDate, experience.endDate) }}
            </p>
            <p v-if="experience.description" class="mt-1 text-sm leading-relaxed text-ink">
              {{ experience.description }}
            </p>
          </li>
        </ul>
        <p v-else class="mt-2 text-sm text-ink-muted">No agregó experiencia.</p>
      </AppCard>

      <AppCard as="section">
        <h2 class="text-lg font-semibold text-ink">Formación</h2>
        <ul v-if="application.candidate.educations.length > 0" class="mt-3 flex flex-col gap-4">
          <li v-for="education in application.candidate.educations" :key="education.id">
            <h3 class="font-medium text-ink">{{ education.degree }}</h3>
            <p v-if="education.field" class="text-sm text-ink">{{ education.field }}</p>
            <p class="text-sm text-ink-muted">
              {{ education.institution }} ·
              {{ formatPeriod(education.startDate, education.endDate) }}
            </p>
          </li>
        </ul>
        <p v-else class="mt-2 text-sm text-ink-muted">No agregó formación.</p>
      </AppCard>
    </template>

    <EmptyState
      v-else
      title="No encontramos esta postulación"
      description="Puede que ya no exista o que el enlace esté mal."
    >
      <RouterLink
        :to="{ name: 'employer.home' }"
        class="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 hover:underline"
      >
        Volver a mis ofertas
      </RouterLink>
    </EmptyState>
  </div>
</template>
