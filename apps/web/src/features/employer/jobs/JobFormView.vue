<script setup lang="ts">
import type { Modality } from '@swipzen/shared/common'
import { ref } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import AppInput from '../../../components/ui/AppInput.vue'
import AppSelect from '../../../components/ui/AppSelect.vue'
import AppTextarea from '../../../components/ui/AppTextarea.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { useToast } from '../../../composables/useToast'
import { SAMPLE_COMPANY } from '../sample'
import JobQuestionsEditor, { type DraftQuestion } from './JobQuestionsEditor.vue'

const MODALITY_OPTIONS: { value: Modality; label: string }[] = [
  { value: 'ONSITE', label: 'Presencial' },
  { value: 'HYBRID', label: 'Híbrido' },
  { value: 'REMOTE', label: 'Remoto' },
]

const { show } = useToast()

const form = ref({
  title: '',
  companyName: SAMPLE_COMPANY.companyName,
  location: '',
  modality: '',
  contractType: '',
  category: '',
  salaryMin: '',
  salaryMax: '',
  salaryCurrency: '',
  summary: '',
  sectionExperience: '',
  sectionProfile: '',
  sectionResponsibilities: '',
  sectionBenefits: '',
})
const questions = ref<DraftQuestion[]>([])
</script>

<template>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
    <h1 class="text-2xl font-bold text-ink">Nueva oferta</h1>
    <SampleNotice />

    <form class="flex flex-col gap-4" @submit.prevent="show('Disponible pronto')">
      <p class="text-sm text-ink-muted">Los campos con * son obligatorios.</p>

      <AppCard as="section" class="flex flex-col gap-4">
        <h2 class="text-lg font-semibold text-ink">Datos de la oferta</h2>
        <AppInput v-model="form.title" label="Título *" required />
        <AppInput v-model="form.companyName" label="Empresa *" required />
        <div class="grid gap-4 sm:grid-cols-2">
          <AppInput v-model="form.location" label="Ubicación *" required />
          <AppSelect
            v-model="form.modality"
            label="Modalidad *"
            :options="MODALITY_OPTIONS"
            required
          />
          <AppInput v-model="form.contractType" label="Tipo de contrato *" required />
          <AppInput v-model="form.category" label="Categoría *" required />
        </div>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <AppInput v-model="form.salaryMin" label="Sueldo mínimo" type="number" min="0" />
          <AppInput v-model="form.salaryMax" label="Sueldo máximo" type="number" min="0" />
          <AppInput
            v-model="form.salaryCurrency"
            label="Moneda"
            hint="Tres letras, como USD."
            maxlength="3"
          />
        </div>
        <AppTextarea v-model="form.summary" label="Resumen *" :rows="3" required />
      </AppCard>

      <AppCard as="section" class="flex flex-col gap-4">
        <h2 class="text-lg font-semibold text-ink">Descripción</h2>
        <AppTextarea v-model="form.sectionExperience" label="Experiencia *" required />
        <AppTextarea v-model="form.sectionProfile" label="Perfil *" required />
        <AppTextarea v-model="form.sectionResponsibilities" label="Funciones *" required />
        <AppTextarea v-model="form.sectionBenefits" label="Qué ofrecemos" />
      </AppCard>

      <AppCard as="section" class="flex flex-col gap-4">
        <div>
          <h2 class="text-lg font-semibold text-ink">Preguntas Sí/No</h2>
          <p class="mt-1 text-sm text-ink-muted">
            Quien postule las responderá antes de enviar. Puedes agregar hasta 10.
          </p>
        </div>
        <JobQuestionsEditor v-model="questions" />
      </AppCard>

      <AppButton type="submit" class="sm:self-end">Guardar oferta</AppButton>
    </form>
  </div>
</template>
