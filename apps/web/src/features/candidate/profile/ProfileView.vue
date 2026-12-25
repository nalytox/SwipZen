<script setup lang="ts">
import { isProfileComplete } from '@swipzen/shared/common'
import AppBadge from '../../../components/ui/AppBadge.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import CandidatePage from '../CandidatePage.vue'
import { formatDate, formatPeriod } from '../format'
import NameAvatar from '../NameAvatar.vue'
import { SAMPLE_PROFILE as profile } from '../sample'

const fullName = `${profile.firstName} ${profile.lastName}`
const isComplete = isProfileComplete(profile)
const facts = [
  { label: 'Email', value: profile.email },
  { label: 'Teléfono', value: profile.phone },
  {
    label: 'Ubicación',
    value: [profile.city, profile.region, profile.country].filter(Boolean).join(', '),
  },
  { label: 'Área de interés', value: profile.areaOfInterest },
]
</script>

<template>
  <CandidatePage title="Mi perfil">
    <AppCard as="section">
      <div class="flex items-center gap-3">
        <NameAvatar :name="fullName" kind="person" own />
        <div class="min-w-0">
          <h2 class="text-lg font-semibold wrap-break-word text-ink">{{ fullName }}</h2>
          <p v-if="profile.profession" class="text-sm text-ink-muted">{{ profile.profession }}</p>
          <p v-if="!profile.photoFileId" class="text-xs text-ink-muted">Aún no subes tu foto</p>
        </div>
      </div>
      <AppBadge class="mt-4" :tone="isComplete ? 'accept' : 'warning'">
        {{
          isComplete ? 'Tienes los datos mínimos para postular' : 'Te faltan datos para postular'
        }}
      </AppBadge>
      <p v-if="profile.bio" class="mt-4 text-sm leading-relaxed text-ink">{{ profile.bio }}</p>
      <dl class="mt-4 grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-2">
        <div v-for="fact in facts" :key="fact.label" class="min-w-0">
          <dt class="text-ink-muted">{{ fact.label }}</dt>
          <dd class="font-medium wrap-anywhere text-ink">{{ fact.value || 'Sin completar' }}</dd>
        </div>
      </dl>
      <ul
        v-if="profile.skills.length > 0"
        class="mt-4 flex flex-wrap gap-2"
        aria-label="Habilidades"
      >
        <li
          v-for="skill in profile.skills"
          :key="skill"
          class="bg-brand-50 px-2 py-0.5 text-xs font-semibold text-ink-muted"
        >
          {{ skill }}
        </li>
      </ul>
    </AppCard>

    <AppCard as="section">
      <h2 class="font-semibold text-ink">CV</h2>
      <template v-if="profile.resume">
        <p class="mt-2 text-sm font-medium wrap-anywhere text-ink">
          {{ profile.resume.originalName }}
        </p>
        <p class="text-xs text-ink-muted">Subido el {{ formatDate(profile.resume.uploadedAt) }}</p>
      </template>
      <p v-else class="mt-2 text-sm text-ink-muted">
        Aún no subes tu CV. Lo necesitas para postular.
      </p>
    </AppCard>

    <AppCard as="section">
      <h2 class="font-semibold text-ink">Experiencia</h2>
      <ul v-if="profile.experiences.length > 0" class="mt-3 flex flex-col gap-4 text-sm">
        <li v-for="item in profile.experiences" :key="item.id">
          <h3 class="font-medium text-ink">{{ item.position }}</h3>
          <p class="text-ink-muted">{{ item.company }}</p>
          <p class="text-xs text-ink-muted">{{ formatPeriod(item.startDate, item.endDate) }}</p>
          <p v-if="item.description" class="mt-1 text-ink">{{ item.description }}</p>
        </li>
      </ul>
      <p v-else class="mt-2 text-sm text-ink-muted">Aún no agregas experiencia.</p>
    </AppCard>

    <AppCard as="section">
      <h2 class="font-semibold text-ink">Formación</h2>
      <ul v-if="profile.educations.length > 0" class="mt-3 flex flex-col gap-4 text-sm">
        <li v-for="item in profile.educations" :key="item.id">
          <h3 class="font-medium text-ink">{{ item.degree }}</h3>
          <p class="text-ink-muted">
            {{ item.institution }}<template v-if="item.field"> · {{ item.field }}</template>
          </p>
          <p class="text-xs text-ink-muted">{{ formatPeriod(item.startDate, item.endDate) }}</p>
        </li>
      </ul>
      <p v-else class="mt-2 text-sm text-ink-muted">Aún no agregas formación.</p>
    </AppCard>
  </CandidatePage>
</template>
