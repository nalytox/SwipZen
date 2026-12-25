<script setup lang="ts">
import type { EmployerProfile } from '@swipzen/shared/employer'
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { ApiRequestError } from '../../../api/client'
import { getOwnProfile } from '../../../api/employer/profile'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import AppSpinner from '../../../components/ui/AppSpinner.vue'
import ErrorState from '../../../components/ui/ErrorState.vue'
import { apiErrorMessage } from '../../auth/formErrors'
import { formatPlace } from '../format'
import CompanyLogo from './CompanyLogo.vue'
import CompanyProfileForm from './CompanyProfileForm.vue'

const profile = ref<EmployerProfile | null>(null)
const loading = ref(false)
const loadError = ref<string | null>(null)
const editing = ref(false)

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
  // The form is much longer: on a phone, the top of the sheet would stay under the sticky header.
  window.scrollTo(0, 0)
  header.value?.querySelector('button')?.focus()
}

function onSaved(saved: EmployerProfile) {
  profile.value = saved
  void closeForm()
}

void load()
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <header ref="header" class="flex min-h-12 items-center justify-between gap-3">
      <h1 class="text-2xl font-bold text-ink">Perfil de empresa</h1>
      <AppButton
        v-if="profile && !editing"
        variant="secondary"
        class="shrink-0"
        @click="editing = true"
      >
        <!-- One text node: the button puts a gap between its children. -->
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
        <CompanyLogo :profile="profile" @updated="profile = $event">
          <h2 class="text-xl font-bold wrap-break-word text-ink">{{ profile.companyName }}</h2>
          <p class="mt-1 text-sm wrap-break-word text-ink-muted">
            {{ formatPlace(profile.city, profile.country) || 'Ciudad y país sin completar' }}
          </p>
        </CompanyLogo>
        <p
          v-if="profile.description"
          class="mt-5 max-w-prose text-base wrap-break-word whitespace-pre-line text-ink"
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
              class="font-semibold wrap-anywhere text-brand-700 underline decoration-brand-300 hover:decoration-current"
              >{{ profile.website }}</a
            >
          </dd>
          <dd v-else class="text-ink-muted">Sin completar</dd>
        </dl>
      </section>

      <section>
        <h2 class="text-lg font-bold text-ink">Contacto</h2>
        <p class="mt-1 text-sm text-ink-muted">
          El correo y el teléfono solo los ven las personas con las que haces Match.
        </p>
        <dl class="mt-4 flex flex-col gap-3">
          <div v-for="{ label, value } in contact" :key="label">
            <dt class="text-sm text-ink-muted">{{ label }}</dt>
            <dd class="wrap-anywhere" :class="value ? 'font-semibold text-ink' : 'text-ink-muted'">
              {{ value ?? 'Sin completar' }}
            </dd>
          </div>
        </dl>
      </section>
    </AppCard>
  </div>
</template>
