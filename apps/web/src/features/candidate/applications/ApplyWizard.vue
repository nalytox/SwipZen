<script setup lang="ts">
import type { JobOfferPublic } from '@swipzen/shared/common'
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import AppTextarea from '../../../components/ui/AppTextarea.vue'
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
const ANSWERS = [
  { label: 'Sí', value: true },
  { label: 'No', value: false },
]

const comingSoon = useComingSoon()
const uid = useId()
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
  <AppCard>
    <form ref="form" class="flex flex-col gap-5" novalidate @submit.prevent="next">
      <div>
        <div class="flex gap-1.5" aria-hidden="true">
          <span
            v-for="(item, index) in STEPS"
            :key="item.id"
            class="h-1.5 flex-1 rounded-full"
            :class="index <= stepIndex ? 'bg-brand-600' : 'bg-line'"
          />
        </div>
        <h2
          ref="heading"
          tabindex="-1"
          class="mt-4 text-lg font-semibold text-ink focus:outline-none"
        >
          <span class="block text-xs font-medium text-ink-muted"
            >Paso {{ stepIndex + 1 }} de {{ STEPS.length }}<span class="sr-only">: </span></span
          >{{ step.title }}
        </h2>
      </div>

      <template v-if="step.id === 'questions'">
        <p v-if="questions.length === 0" class="text-sm text-ink-muted">
          Esta oferta no tiene preguntas. Puedes continuar.
        </p>
        <fieldset
          v-for="question in questions"
          :key="question.id"
          :data-missing="(showMissing && question.isMissing) || undefined"
          :aria-describedby="
            showMissing && question.isMissing ? `${uid}-${question.id}-error` : undefined
          "
        >
          <legend class="text-sm font-medium text-ink">
            {{ question.text }}
            <span v-if="!question.isRequired" class="font-normal text-ink-muted">(opcional)</span>
          </legend>
          <div class="mt-2 grid grid-cols-2 gap-3">
            <label
              v-for="option in ANSWERS"
              :key="option.label"
              class="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line px-4 text-sm font-medium text-ink has-checked:border-brand-600 has-checked:bg-brand-50"
            >
              <input
                v-model="answers[question.id]"
                type="radio"
                class="size-4 accent-brand-600"
                :name="`${uid}-${question.id}`"
                :value="option.value"
              />
              {{ option.label }}
            </label>
          </div>
          <p
            v-if="showMissing && question.isMissing"
            :id="`${uid}-${question.id}-error`"
            class="mt-1.5 text-sm text-reject"
          >
            Responde esta pregunta para continuar.
          </p>
        </fieldset>
      </template>

      <template v-else-if="step.id === 'review'">
        <p v-if="questions.length === 0" class="text-sm text-ink-muted">
          No hay respuestas que revisar.
        </p>
        <template v-else>
          <p class="text-sm text-ink-muted">Si algo no está bien, vuelve al paso anterior.</p>
          <dl class="divide-y divide-line text-sm">
            <div v-for="question in questions" :key="question.id" class="flex gap-4 py-3">
              <dt class="flex-1 text-ink">{{ question.text }}</dt>
              <dd class="font-semibold text-ink">{{ question.answerText }}</dd>
            </div>
          </dl>
        </template>
      </template>

      <AppTextarea
        v-else-if="step.id === 'letter'"
        v-model="coverLetter"
        label="Cuenta por qué te interesa esta oferta (opcional)"
        :hint="`${coverLetter.length} de ${LETTER_MAX} caracteres`"
        :maxlength="LETTER_MAX"
        :rows="8"
      />

      <dl v-else-if="step.id === 'summary'" class="flex flex-col gap-4 text-sm">
        <div>
          <dt class="text-ink-muted">Oferta</dt>
          <dd class="font-semibold text-ink">{{ offer.title }}</dd>
          <dd class="text-ink">{{ offer.companyName }}</dd>
        </div>
        <div v-if="questions.length > 0">
          <dt class="text-ink-muted">Respuestas</dt>
          <dd v-for="question in questions" :key="question.id" class="text-ink">
            {{ question.text }} <strong>{{ question.answerText }}</strong>
          </dd>
        </div>
        <div>
          <dt class="text-ink-muted">Carta de interés</dt>
          <dd class="wrap-anywhere whitespace-pre-line text-ink">
            {{ coverLetter.trim() || 'Sin carta' }}
          </dd>
        </div>
        <div>
          <dt class="text-ink-muted">CV</dt>
          <dd class="wrap-anywhere text-ink">
            {{ SAMPLE_PROFILE.resume?.originalName ?? 'Aún no subes tu CV' }}
          </dd>
        </div>
      </dl>

      <p v-else class="text-sm leading-relaxed text-ink">
        Al confirmar, {{ offer.companyName }} podrá ver tu perfil, tu CV, tus respuestas y tu carta.
        Tu email y tu teléfono solo se comparten si hay un Match.
      </p>

      <div class="flex justify-between gap-3">
        <AppButton v-if="stepIndex > 0" variant="secondary" @click="goTo(stepIndex - 1)">
          Anterior
        </AppButton>
        <AppButton type="submit" class="ml-auto" @click="ignoreDoubleClick">
          {{ isLastStep ? 'Confirmar postulación' : 'Siguiente' }}
        </AppButton>
      </div>
    </form>
  </AppCard>
</template>
