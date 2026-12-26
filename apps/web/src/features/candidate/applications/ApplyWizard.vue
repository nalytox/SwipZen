<script setup lang="ts">
import type { JobOfferPublic } from '@swipzen/shared/common'
import { computed, nextTick, ref, shallowRef, useTemplateRef } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import AppTextarea from '../../../components/ui/AppTextarea.vue'
import ChoiceGroup from '../../../components/ui/ChoiceGroup.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'
import { SAMPLE_PROFILE } from '../sample'
import { useComingSoon } from '../useComingSoon'

const props = defineProps<{ offer: JobOfferPublic }>()

const STEPS = [
  { id: 'questions', title: 'Preguntas' },
  { id: 'review', title: 'Revisa tus respuestas' },
  { id: 'letter', title: 'Carta de interés' },
  { id: 'summary', title: 'Resumen' },
  { id: 'confirm', title: 'Confirma tu postulación' },
] as const
const LETTER_MAX = 2000
const ANSWERS: { value: 'no' | 'yes'; label: string }[] = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Sí' },
]

const comingSoon = useComingSoon()
const form = useTemplateRef<HTMLFormElement>('form')
const heading = useTemplateRef<HTMLElement>('heading')

const stepIndex = shallowRef(0)
const answers = ref<Record<string, boolean>>({})
const coverLetter = shallowRef('')
const showMissing = shallowRef(false)

const step = computed(() => STEPS[stepIndex.value]!)
const isLastStep = computed(() => stepIndex.value === STEPS.length - 1)

const questions = computed(() =>
  props.offer.questions
    .toSorted((a, b) => a.position - b.position)
    .map((question) => {
      const answer = answers.value[question.id]
      return {
        ...question,
        choice: answer === undefined ? null : answer ? ('yes' as const) : ('no' as const),
        answerText: answer === undefined ? 'Sin responder' : answer ? 'Sí' : 'No',
        isMissing: question.isRequired && answer === undefined,
      }
    }),
)

async function goTo(index: number) {
  stepIndex.value = index
  await nextTick()
  // Focus on the title makes a screen reader announce the new step.
  heading.value?.focus()
}

// The button stays in place between steps, so a double click would also confirm the next one.
function ignoreDoubleClick(event: MouseEvent) {
  if (event.detail > 1) event.preventDefault()
}

async function next() {
  if (step.value.id === 'questions' && questions.value.some((question) => question.isMissing)) {
    showMissing.value = true
    await nextTick()
    form.value?.querySelector<HTMLElement>('[data-missing] input')?.focus()
    return
  }
  if (isLastStep.value) comingSoon()
  else await goTo(stepIndex.value + 1)
}
</script>

<template>
  <form ref="form" class="flex flex-col gap-3.5" novalidate @submit.prevent="next">
    <div class="px-2 pb-1.5 lg:px-0">
      <div class="flex gap-1" aria-hidden="true">
        <span
          v-for="(item, index) in STEPS"
          :key="item.id"
          class="h-1 flex-1"
          :class="index <= stepIndex ? 'bg-ink' : 'bg-lilac-100'"
        />
      </div>
      <h2 ref="heading" tabindex="-1" class="mt-4 text-lg font-semibold outline-none">
        <span class="block font-sans text-sm font-normal tracking-normal text-ink-muted"
          >Paso {{ stepIndex + 1 }} de {{ STEPS.length }}<span class="sr-only">: </span></span
        >{{ step.title }}
      </h2>
    </div>

    <template v-if="step.id === 'questions'">
      <AppCard v-if="questions.length === 0" as="p">
        Esta oferta no tiene preguntas. Puedes continuar.
      </AppCard>
      <ChoiceGroup
        v-for="question in questions"
        :key="question.id"
        :model-value="question.choice"
        :legend="question.isRequired ? question.text : `${question.text} (opcional)`"
        :options="ANSWERS"
        :error="
          showMissing && question.isMissing ? 'Responde esta pregunta para continuar.' : undefined
        "
        :data-missing="(showMissing && question.isMissing) || undefined"
        @update:model-value="answers[question.id] = $event === 'yes'"
      />
    </template>

    <template v-else-if="step.id === 'review'">
      <AppCard v-if="questions.length === 0" as="p">No hay respuestas que revisar.</AppCard>
      <AppCard v-else>
        <p class="text-ink-muted">Si algo no está bien, vuelve al paso anterior.</p>
        <dl class="mt-4 flex flex-col gap-3">
          <div
            v-for="question in questions"
            :key="question.id"
            class="flex flex-wrap justify-between gap-x-7 gap-y-1"
          >
            <dt class="flex-1 basis-44">{{ question.text }}</dt>
            <dd class="font-bold">{{ question.answerText }}</dd>
          </div>
        </dl>
      </AppCard>
    </template>

    <SplitCard v-else-if="step.id === 'letter'" tone="fields">
      <AppTextarea
        v-model="coverLetter"
        label="Cuenta por qué te interesa esta oferta (opcional)"
        :hint="`${coverLetter.length} de ${LETTER_MAX} caracteres`"
        :maxlength="LETTER_MAX"
        :rows="8"
      />
    </SplitCard>

    <AppCard
      v-else-if="step.id === 'summary'"
      as="dl"
      class="flex flex-col gap-4 [&_dt]:text-xs [&_dt]:text-ink-muted"
    >
      <div>
        <dt>Oferta</dt>
        <dd class="font-semibold">{{ offer.title }}</dd>
        <dd>{{ offer.companyName }}</dd>
      </div>
      <div v-if="questions.length > 0">
        <dt>Respuestas</dt>
        <dd v-for="question in questions" :key="question.id">
          {{ question.text }} <strong class="font-semibold">{{ question.answerText }}</strong>
        </dd>
      </div>
      <div>
        <dt>Carta de interés</dt>
        <dd class="wrap-anywhere whitespace-pre-line">{{ coverLetter.trim() || 'Sin carta' }}</dd>
      </div>
      <div>
        <dt>CV</dt>
        <dd class="wrap-anywhere">
          {{ SAMPLE_PROFILE.resume?.originalName ?? 'Aún no subes tu CV' }}
        </dd>
      </div>
    </AppCard>

    <AppCard v-else as="p">
      Al confirmar, {{ offer.companyName }} podrá ver tu perfil, tu CV, tus respuestas y tu carta.
      Tu email y tu teléfono solo se comparten si hay un Match.
    </AppCard>

    <div class="flex flex-wrap gap-3.5 *:flex-1 *:px-2.5">
      <AppButton v-if="stepIndex > 0" variant="secondary" @click="goTo(stepIndex - 1)">
        Anterior
      </AppButton>
      <AppButton type="submit" class="grow-[1.7]!" @click="ignoreDoubleClick">
        {{ isLastStep ? 'Confirmar postulación' : 'Siguiente' }}
      </AppButton>
    </div>
  </form>
</template>
