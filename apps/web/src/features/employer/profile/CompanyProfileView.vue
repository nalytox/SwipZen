<script setup lang="ts">
import type { EmployerProfile } from '@swipzen/shared/employer'
import { computed, ref } from 'vue'
import { getOwnProfile } from '../../../api/employer/profile'
import AppCard from '../../../components/ui/AppCard.vue'
import AppSpinner from '../../../components/ui/AppSpinner.vue'
import ErrorState from '../../../components/ui/ErrorState.vue'
import PaperEmblem from '../../../components/ui/PaperEmblem.vue'
import { apiErrorMessage } from '../../auth/formErrors'
import { formatPlace } from '../format'

const profile = ref<EmployerProfile | null>(null)
const loading = ref(false)
const loadError = ref<string | null>(null)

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
    loadError.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

void load()
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <h1 class="text-2xl font-bold text-ink">Perfil de empresa</h1>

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
    <AppCard v-else-if="profile" class="divide-y divide-line *:py-6 *:first:pt-0 *:last:pb-0">
      <section>
        <div class="flex items-center gap-4 sm:gap-6">
          <PaperEmblem :seed="profile.companyName" own class="size-20 sm:size-28" />
          <div class="min-w-0">
            <h2 class="text-xl font-bold wrap-break-word text-ink">{{ profile.companyName }}</h2>
            <p class="mt-1 text-sm wrap-break-word text-ink-muted">
              {{ formatPlace(profile.city, profile.country) || 'Ciudad y país sin completar' }}
            </p>
          </div>
        </div>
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
