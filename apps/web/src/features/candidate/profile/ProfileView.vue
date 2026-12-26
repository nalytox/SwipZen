<script setup lang="ts">
import type { CandidateProfile } from '@swipzen/shared/candidate'
import { isProfileComplete, type ProfileFields } from '@swipzen/shared/common'
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { getOwnProfile } from '../../../api/candidate/profile'
import AppButton from '../../../components/ui/AppButton.vue'
import AppSpinner from '../../../components/ui/AppSpinner.vue'
import ErrorState from '../../../components/ui/ErrorState.vue'
import PageHeader from '../../../components/ui/PageHeader.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'
import { useToast } from '../../../composables/useToast'
import { useAuthStore } from '../../../stores/auth'
import { apiErrorMessage } from '../../auth/formErrors'
import LogoutButton from '../../auth/LogoutButton.vue'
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
const root = useTemplateRef<HTMLElement>('root')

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
  root.value?.querySelector<HTMLElement>('[data-edit-profile]')?.focus()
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
  root.value?.querySelector('h1')?.focus()
}

void load()
</script>

<template>
  <div ref="root" class="pb-8">
    <PageHeader title="Tu perfil">
      <LogoutButton class="lg:hidden" />
    </PageHeader>

    <AppSpinner
      v-if="loading"
      size="lg"
      label="Cargando tu perfil"
      class="w-full justify-center py-16"
    />
    <ErrorState
      v-else-if="loadError"
      class="max-w-3xl"
      title="No pudimos cargar tu perfil"
      :description="loadError"
      @retry="load"
    />
    <ProfileForm
      v-else-if="!profile || editing"
      class="max-w-3xl"
      :profile="profile"
      @saved="onSaved"
      @cancel="closeForm"
    />
    <div v-else class="lg:grid lg:grid-cols-[28.5rem_minmax(0,1fr)] lg:items-start lg:gap-20">
      <div class="flex flex-col gap-3.5">
        <SplitCard as="section">
          <p v-if="profile.profession" class="mb-3 font-semibold wrap-anywhere">
            {{ profile.profession }}
          </p>
          <h2
            class="text-3xl text-[length:min(var(--text-3xl),(100cqw-3rem)/6.2)] font-bold wrap-break-word"
          >
            {{ fullName }}
          </h2>
          <p v-if="profile.bio" class="mt-4.5 wrap-anywhere whitespace-pre-line">
            {{ profile.bio }}
          </p>
          <template #actions>
            <!-- The focus comes here after saving, and the margin brings the title into view. -->
            <AppButton data-edit-profile class="scroll-mt-[50dvh]" @click="editing = true">
              <span>Editar<span class="sr-only"> perfil</span></span>
            </AppButton>
          </template>
        </SplitCard>
        <SplitCard v-if="missing">
          <p>Para postular te falta completar: {{ missing }}.</p>
        </SplitCard>
        <p v-else class="px-6 pt-2 text-ink-muted">
          Tienes los datos mínimos para postular. También necesitarás un CV: pronto podrás subirlo.
        </p>
      </div>

      <div class="flex flex-col gap-3.5">
        <dl
          class="flex flex-col gap-4 px-6 pt-6.5 pb-4 lg:px-0 lg:pt-6 [&_dt]:text-xs [&_dt]:text-ink-muted"
        >
          <div v-for="fact in facts" :key="fact.label">
            <dt>{{ fact.label }}</dt>
            <dd class="wrap-anywhere" :class="{ 'font-semibold': fact.value }">
              {{ fact.value || 'Sin completar' }}
            </dd>
          </div>
          <div v-if="profile.skills.length > 0">
            <dt>Maneja</dt>
            <dd class="font-semibold">
              <ul class="flex flex-wrap gap-x-1" aria-label="Habilidades">
                <li
                  v-for="skill in profile.skills"
                  :key="skill"
                  class="wrap-anywhere not-last:after:content-[',']"
                >
                  {{ skill }}
                </li>
              </ul>
            </dd>
          </div>
        </dl>

        <ExperienceSection v-model="profile.experiences" @gone="onGone" />
        <EducationSection v-model="profile.educations" @gone="onGone" />
      </div>
    </div>
  </div>
</template>
