<script setup lang="ts">
import type { CandidateProfile } from '@swipzen/shared/candidate'
import { isProfileComplete, type ProfileFields } from '@swipzen/shared/common'
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { getOwnProfile } from '../../../api/candidate/profile'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import AppSpinner from '../../../components/ui/AppSpinner.vue'
import ErrorState from '../../../components/ui/ErrorState.vue'
import { useToast } from '../../../composables/useToast'
import { useAuthStore } from '../../../stores/auth'
import { apiErrorMessage } from '../../auth/formErrors'
import NameAvatar from '../NameAvatar.vue'
import EducationSection from './EducationSection.vue'
import ExperienceSection from './ExperienceSection.vue'
import ProfileForm from './ProfileForm.vue'
import { isNotFound } from './profileItems'

// The names the form uses, for every field of the minimum (C-08).
const MINIMUM_LABELS: Record<keyof ProfileFields, string> = {
  firstName: 'Nombre',
  lastName: 'Apellido',
  phone: 'Teléfono',
  city: 'Ciudad',
  country: 'País',
  profession: 'Profesión',
}
const listFormat = new Intl.ListFormat('es')

const profile = ref<CandidateProfile | null>(null)
const loading = ref(false)
const loadError = ref<string | null>(null)
const editing = ref(false)

const auth = useAuthStore()
const toast = useToast()
const header = useTemplateRef<HTMLElement>('header')

const fullName = computed(() => `${profile.value?.firstName} ${profile.value?.lastName}`)

const missing = computed(() => {
  const current = profile.value
  if (!current || isProfileComplete(current)) return null
  const keys = Object.keys(MINIMUM_LABELS) as (keyof ProfileFields)[]
  return listFormat.format(
    keys.filter((key) => !current[key]?.trim()).map((key) => MINIMUM_LABELS[key]),
  )
})

const facts = computed(() => [
  { label: 'Correo', value: auth.user?.email },
  { label: 'Teléfono', value: profile.value?.phone },
  {
    label: 'Ubicación',
    value: [profile.value?.city, profile.value?.region, profile.value?.country]
      .filter(Boolean)
      .join(', '),
  },
  { label: 'Área de interés', value: profile.value?.areaOfInterest },
])

async function load() {
  loading.value = true
  loadError.value = null
  try {
    profile.value = await getOwnProfile()
  } catch (error) {
    profile.value = null
    // D-022: the profile is born with its first save, so this account just has not filled it yet.
    if (!isNotFound(error)) loadError.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function closeForm() {
  editing.value = false
  await nextTick()
  header.value?.querySelector('button')?.focus()
}

function onSaved(saved: CandidateProfile) {
  profile.value = saved
  void closeForm()
}

async function onGone() {
  toast.show('Eso ya no existe. Actualizamos tu perfil.', 'error')
  void load()
  await nextTick()
  // Everything else on the page is about to be replaced.
  header.value?.querySelector('h1')?.focus()
}

void load()
</script>

<template>
  <div class="mx-auto flex w-full max-w-2xl flex-col gap-4">
    <header ref="header" class="flex min-h-11 flex-wrap items-center justify-between gap-2">
      <h1 tabindex="-1" class="text-2xl leading-tight font-bold text-ink">Mi perfil</h1>
      <AppButton v-if="profile && !loading && !editing" variant="secondary" @click="editing = true">
        Editar perfil
      </AppButton>
    </header>

    <AppSpinner
      v-if="loading"
      size="lg"
      label="Cargando tu perfil"
      class="self-center py-12 text-brand-700"
    />
    <ErrorState
      v-else-if="loadError"
      title="No pudimos cargar tu perfil"
      :description="loadError"
      @retry="load"
    />
    <ProfileForm
      v-else-if="!profile || editing"
      :profile="profile"
      @saved="onSaved"
      @cancel="closeForm"
    />
    <template v-else>
      <AppCard as="section">
        <div class="flex items-center gap-3">
          <NameAvatar :name="fullName" kind="person" own />
          <div class="min-w-0">
            <h2 class="text-lg font-semibold wrap-anywhere text-ink">{{ fullName }}</h2>
            <p v-if="profile.profession" class="text-sm wrap-anywhere text-ink-muted">
              {{ profile.profession }}
            </p>
          </div>
        </div>
        <p v-if="missing" class="mt-4 bg-warning-soft px-3 py-2 text-sm text-warning">
          Para postular te falta completar: {{ missing }}.
        </p>
        <p v-else class="mt-4 bg-accept-soft px-3 py-2 text-sm text-accept">
          Tienes los datos mínimos para postular. También necesitarás un CV: pronto podrás subirlo.
        </p>
        <p
          v-if="profile.bio"
          class="mt-4 text-sm leading-relaxed wrap-anywhere whitespace-pre-line text-ink"
        >
          {{ profile.bio }}
        </p>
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
            class="bg-brand-50 px-2 py-0.5 text-xs font-semibold wrap-anywhere text-ink-muted"
          >
            {{ skill }}
          </li>
        </ul>
      </AppCard>

      <ExperienceSection v-model="profile.experiences" @gone="onGone" />
      <EducationSection v-model="profile.educations" @gone="onGone" />
    </template>
  </div>
</template>
