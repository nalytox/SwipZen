<script setup lang="ts">
import type { ApplicationStatus } from '@swipzen/shared/common'
import { computed } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import EmptyState from '../../../components/ui/EmptyState.vue'
import LinkButton from '../../../components/ui/LinkButton.vue'
import PageHeader from '../../../components/ui/PageHeader.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'
import StatusLine from '../../../components/ui/StatusLine.vue'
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
  <div v-if="application" class="pb-8">
    <p class="px-2 pt-6.5 pb-4.5 lg:px-0 lg:pb-7.5">
      <RouterLink
        :to="{ name: 'employer.applicants', params: { id: application.jobOffer.id } }"
        class="link"
      >
        Volver a postulantes
      </RouterLink>
    </p>
    <SampleNotice class="-mt-2 mb-4.5 lg:-mt-4.5 lg:mb-7.5" />

    <div class="lg:grid lg:grid-cols-[28.5rem_minmax(0,1fr)] lg:items-start lg:gap-20">
      <div>
        <SplitCard>
          <p v-if="application.candidate.profession" class="font-semibold">
            {{ application.candidate.profession }}
          </p>
          <h1
            class="mt-3 mb-3.5 text-[length:min(2.625rem,(100cqw-3rem)/5)]/[0.98] font-bold tracking-[-0.027em]"
          >
            {{ name }}
          </h1>
          <p>
            {{
              formatPlace(
                application.candidate.city,
                application.candidate.region,
                application.candidate.country,
              )
            }}
          </p>
          <p>
            Postuló a {{ application.jobOffer.title }} el {{ formatDay(application.submittedAt) }}
          </p>
          <p v-if="RESUME_STATUSES.includes(application.status)" class="mt-5.5">
            <AppButton variant="ghost" @click="show('Disponible pronto')">Ver su CV</AppButton>
          </p>
          <template v-if="application.status === 'PENDING'" #actions>
            <AppButton variant="secondary" @click="show('Disponible pronto')">Rechazar</AppButton>
            <AppButton @click="show('Disponible pronto')">Aceptar</AppButton>
          </template>
        </SplitCard>
        <StatusLine
          v-if="application.status !== 'PENDING'"
          :status="application.status"
          :name="name"
          audience="EMPLOYER"
          class="px-6 pt-4.5"
        />
      </div>

      <div class="flex flex-col gap-6.5 px-6 pt-6.5 *:flex *:flex-col *:gap-3 lg:px-0 lg:pt-6">
        <section>
          <h2 class="text-lg font-semibold">Lo que respondió</h2>
          <dl class="flex flex-col gap-3">
            <div
              v-for="{ questionId, questionText, answer } in application.answers"
              :key="questionId"
              class="flex flex-wrap justify-between gap-x-7 gap-y-1"
            >
              <dt class="flex-1 basis-44">{{ questionText }}</dt>
              <dd class="font-bold">{{ answer ? 'Sí' : 'No' }}</dd>
            </div>
          </dl>
        </section>

        <section>
          <h2 class="text-lg font-semibold">Su carta</h2>
          <p v-if="application.coverLetter" class="max-w-prose leading-[1.55] whitespace-pre-line">
            {{ application.coverLetter }}
          </p>
          <p v-else class="text-ink-muted">No incluyó una carta.</p>
        </section>

        <section>
          <h2 class="text-lg font-semibold">Su perfil</h2>
          <p v-if="application.candidate.bio" class="max-w-prose leading-[1.55]">
            {{ application.candidate.bio }}
          </p>
          <p v-if="application.candidate.skills.length > 0">
            Maneja {{ application.candidate.skills.join(', ') }}.
          </p>
          <p v-if="application.candidate.areaOfInterest" class="text-ink-muted">
            Área de interés: {{ application.candidate.areaOfInterest }}
          </p>
        </section>

        <section>
          <h2 class="text-lg font-semibold">Experiencia</h2>
          <ul v-if="application.candidate.experiences.length > 0" class="flex flex-col gap-4.5">
            <li v-for="experience in application.candidate.experiences" :key="experience.id">
              <h3 class="font-sans font-semibold">{{ experience.position }}</h3>
              <p class="text-sm text-ink-muted">
                {{ experience.company }},
                {{ formatPeriod(experience.startDate, experience.endDate) }}
              </p>
              <p v-if="experience.description" class="mt-1 max-w-prose leading-[1.55]">
                {{ experience.description }}
              </p>
            </li>
          </ul>
          <p v-else class="text-ink-muted">No agregó experiencia.</p>
        </section>

        <section>
          <h2 class="text-lg font-semibold">Formación</h2>
          <ul v-if="application.candidate.educations.length > 0" class="flex flex-col gap-4.5">
            <li v-for="education in application.candidate.educations" :key="education.id">
              <h3 class="font-sans font-semibold">{{ education.degree }}</h3>
              <p v-if="education.field">{{ education.field }}</p>
              <p class="text-sm text-ink-muted">
                {{ education.institution }},
                {{ formatPeriod(education.startDate, education.endDate) }}
              </p>
            </li>
          </ul>
          <p v-else class="text-ink-muted">No agregó formación.</p>
        </section>
      </div>
    </div>
  </div>

  <div v-else class="max-w-3xl pb-8">
    <PageHeader title="Postulación" />
    <EmptyState
      title="No encontramos esta postulación"
      description="Puede que ya no exista o que el enlace esté mal."
    >
      <LinkButton :to="{ name: 'employer.home' }">Volver a mis ofertas</LinkButton>
    </EmptyState>
  </div>
</template>
