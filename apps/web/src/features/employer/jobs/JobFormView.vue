<script setup lang="ts">
import { JOB_CATEGORIES, type Modality } from '@swipzen/shared/common'
import { ref } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppInput from '../../../components/ui/AppInput.vue'
import AppSelect from '../../../components/ui/AppSelect.vue'
import AppTextarea from '../../../components/ui/AppTextarea.vue'
import PageHeader from '../../../components/ui/PageHeader.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'
import { useToast } from '../../../composables/useToast'
import { SAMPLE_COMPANY } from '../sample'
import JobQuestionsEditor, { type DraftQuestion } from './JobQuestionsEditor.vue'

const MODALITY_OPTIONS: { value: Modality; label: string }[] = [
  { value: 'ONSITE', label: 'Presencial' },
  { value: 'HYBRID', label: 'Híbrido' },
  { value: 'REMOTE', label: 'Remoto' },
]
const CATEGORY_OPTIONS = JOB_CATEGORIES.map((category) => ({ value: category, label: category }))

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
  <div class="max-w-3xl pb-8">
    <PageHeader title="Nueva oferta" />
    <SampleNotice class="-mt-2 mb-4.5 lg:-mt-4.5 lg:mb-7.5" />

    <form class="flex flex-col gap-3.5" @submit.prevent="show('Disponible pronto')">
      <p class="px-2 text-sm text-ink-muted lg:px-0">Los campos con * son obligatorios.</p>

      <SplitCard tone="fields">
        <AppInput v-model="form.title" label="Título *" required />
        <AppInput v-model="form.companyName" label="Empresa *" required />
        <!-- Two fields share a row only where the longest option fits in half of it. -->
        <div class="grid gap-x-1 @min-[20rem]:grid-cols-2">
          <AppInput v-model="form.location" label="Ubicación *" required />
          <AppSelect
            v-model="form.modality"
            label="Modalidad *"
            :options="MODALITY_OPTIONS"
            placeholder="Elige una"
            required
          />
        </div>
        <div class="grid gap-x-1 @min-[32rem]:grid-cols-2">
          <AppInput v-model="form.contractType" label="Contrato *" required />
          <AppSelect
            v-model="form.category"
            label="Categoría *"
            :options="CATEGORY_OPTIONS"
            placeholder="Elige una"
            required
          />
        </div>
        <!-- And three, where an amount of seven digits does. -->
        <div
          class="grid gap-x-1 @min-[18rem]:grid-cols-2 @min-[18rem]:*:last:col-span-2 @min-[21rem]:grid-cols-[1.45fr_1.25fr_1fr] @min-[21rem]:*:not-first:pl-4.5 @min-[21rem]:*:last:col-span-1"
        >
          <AppInput v-model="form.salaryMin" label="Sueldo desde" type="number" min="0" />
          <AppInput v-model="form.salaryMax" label="Hasta" type="number" min="0" />
          <AppInput v-model="form.salaryCurrency" label="Moneda" placeholder="USD" maxlength="3" />
        </div>
        <AppTextarea v-model="form.summary" label="Resumen *" :rows="3" required />
      </SplitCard>

      <section class="pt-3">
        <h2 class="mb-3 px-6 text-lg font-semibold lg:px-0">Descripción</h2>
        <SplitCard tone="fields">
          <AppTextarea v-model="form.sectionExperience" label="Experiencia *" required />
          <AppTextarea v-model="form.sectionProfile" label="Perfil *" required />
          <AppTextarea v-model="form.sectionResponsibilities" label="Funciones *" required />
          <AppTextarea v-model="form.sectionBenefits" label="Qué ofrecemos" />
        </SplitCard>
      </section>

      <section class="pt-3 pb-3">
        <h2 class="px-6 text-lg font-semibold lg:px-0">Preguntas Sí/No</h2>
        <p class="mt-1 mb-3 px-6 text-ink-muted lg:px-0">
          Quien postule las responderá antes de enviar. Puedes agregar hasta 10.
        </p>
        <JobQuestionsEditor v-model="questions" />
      </section>

      <div class="flex flex-wrap gap-3.5 *:flex-1 *:px-2.5">
        <AppButton type="submit" variant="secondary">Borrador</AppButton>
        <AppButton type="submit" class="grow-[1.7]!">Publicar</AppButton>
      </div>
    </form>
  </div>
</template>
