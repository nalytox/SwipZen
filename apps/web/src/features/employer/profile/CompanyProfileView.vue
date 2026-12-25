<script setup lang="ts">
import type { EmployerProfile } from '@swipzen/shared/employer'
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { ApiRequestError } from '../../../api/client'
import { getOwnProfile } from '../../../api/employer/profile'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import AppSpinner from '../../../components/ui/AppSpinner.vue'
import ErrorState from '../../../components/ui/ErrorState.vue'
import { useToast } from '../../../composables/useToast'
import { apiErrorMessage } from '../../auth/formErrors'
import { formatPlace } from '../format'
import CompanyLogo from './CompanyLogo.vue'
import CompanyProfileForm from './CompanyProfileForm.vue'

const profile = ref<EmployerProfile | null>(null)
const loading = ref(false)
const loadError = ref<string | null>(null)
const editing = ref(false)

const toast = useToast()
const header = useTemplateRef<HTMLElement>('header')

const contact = computed(() => [
  { label: 'Correo de contacto', value: profile.value?.contactEmail },
  { label: 'Teléfono', value: profile.value?.phone },
])

async function load() {
  loading.value = true
  loadError.value = null
  try {
    profile.value = await getOwnProfile()
  } catch (error) {
    // D-022: the profile is born with its first save, so this company just has not filled it yet.
    const isNew = error instanceof ApiRequestError && error.code === 'NOT_FOUND'
    if (!isNew) loadError.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

async function closeForm() {
  editing.value = false
  await nextTick()
  header.value?.querySelector('button')?.focus()
}

function onSaved(saved: EmployerProfile) {
  profile.value = saved
  void closeForm()
}

function onLogoFailed() {
  // The reason is on the sheet, which is hidden while the form is open.
  if (editing.value) toast.show('No pudimos actualizar el logo.', 'error')
}

void load()
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <header ref="header" class="flex min-h-12 flex-wrap items-center justify-between gap-2">
      <h1 class="flex-1 basis-40 text-2xl font-bold text-ink">Perfil de empresa</h1>
      <AppButton
        v-if="profile && !editing"
        variant="secondary"
        class="shrink-0"
        @click="editing = true"
      >
        <!-- In one span, because the button leaves a gap between its children. -->
        <span>Editar<span class="max-[26rem]:sr-only"> perfil</span></span>
      </AppButton>
    </header>

    <AppSpinner
      v-if="loading"
      size="lg"
      label="Cargando el perfil"
      class="self-center py-12 text-brand-700"
    />
    <ErrorState
      v-else-if="loadError"
      title="No pudimos cargar el perfil"
      :description="loadError"
      @retry="load"
    />
    <CompanyProfileForm
      v-else-if="!profile || editing"
      :profile="profile"
      @saved="onSaved"
      @cancel="closeForm"
    />
    <!-- Hidden and not removed while editing: a logo that is still uploading has to end up here. -->
    <AppCard
      v-if="profile"
      v-show="!editing"
      class="divide-y divide-line *:py-6 *:first:pt-0 *:last:pb-0"
    >
      <section>
        <CompanyLogo :profile="profile" @updated="profile = $event" @failed="onLogoFailed">
          <h2 class="text-xl font-bold text-ink">{{ profile.companyName }}</h2>
          <p class="mt-1 text-sm text-ink-muted">
            {{ formatPlace(profile.city, profile.country) || 'Ciudad y país sin completar' }}
          </p>
        </CompanyLogo>
        <p
          v-if="profile.description"
          class="mt-5 max-w-prose text-base whitespace-pre-line text-ink"
        >
          {{ profile.description }}
        </p>
        <p v-else class="mt-5 text-sm text-ink-muted">Descripción sin completar</p>
        <dl class="mt-5">
          <dt class="text-sm text-ink-muted">Sitio web</dt>
          <dd v-if="profile.website">
            <a
              :href="profile.website"
              target="_blank"
              rel="noopener noreferrer"
              class="font-semibold text-brand-700 underline decoration-brand-300 hover:decoration-current"
              >{{ profile.website }}</a
            >
          </dd>
          <dd v-else class="text-ink">Sin completar</dd>
        </dl>
      </section>

      <section>
        <h2 class="text-lg font-bold text-ink">Contacto</h2>
        <p class="mt-1 text-sm text-ink-muted">
          El correo y el teléfono solo los ven las personas con las que haces Match.
        </p>
        <p
          v-if="!profile.contactEmail && !profile.phone"
          class="mt-3 bg-warning-soft px-3 py-2 text-sm text-warning"
        >
          Completa al menos uno. Sin ellos, quien haga Match contigo no tendrá cómo contactarte.
        </p>
        <dl class="mt-4 flex flex-col gap-3">
          <div v-for="{ label, value } in contact" :key="label">
            <dt class="text-sm text-ink-muted">{{ label }}</dt>
            <dd class="text-ink" :class="{ 'font-semibold': value }">
              {{ value ?? 'Sin completar' }}
            </dd>
          </div>
        </dl>
      </section>
    </AppCard>
  </div>
</template>
