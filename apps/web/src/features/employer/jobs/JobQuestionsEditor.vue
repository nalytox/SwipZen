<script lang="ts">
export type DraftQuestion = { key: number; text: string; isRequired: boolean }
</script>

<script setup lang="ts">
import { nextTick, useTemplateRef } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppInput from '../../../components/ui/AppInput.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'

// Limits from D-011.
const MAX_QUESTIONS = 10
const MAX_LENGTH = 200

const questions = defineModel<DraftQuestion[]>({ required: true })

const root = useTemplateRef<HTMLElement>('root')
let nextKey = 0

async function focus(selector: string) {
  await nextTick()
  root.value?.querySelector<HTMLElement>(selector)?.focus()
}

function add() {
  questions.value = [...questions.value, { key: nextKey++, text: '', isRequired: true }]
  void focus('li:last-child input')
}

function update(key: number, changes: Partial<Omit<DraftQuestion, 'key'>>) {
  questions.value = questions.value.map((q) => (q.key === key ? { ...q, ...changes } : q))
}

function remove(key: number) {
  questions.value = questions.value.filter((q) => q.key !== key)
  // The clicked button is gone, so keyboard users would lose their place.
  void focus('[data-add-question]')
}

function onRequiredChange(key: number, event: Event) {
  if (event.target instanceof HTMLInputElement) update(key, { isRequired: event.target.checked })
}
</script>

<template>
  <div ref="root" class="flex flex-col gap-3.5">
    <ul v-if="questions.length > 0" class="flex flex-col gap-3.5">
      <li v-for="(question, index) in questions" :key="question.key">
        <fieldset class="min-w-0">
          <legend class="sr-only">Pregunta {{ index + 1 }}</legend>
          <SplitCard tone="fields">
            <AppInput
              :model-value="question.text"
              :label="`Pregunta ${index + 1} *`"
              type="text"
              :maxlength="MAX_LENGTH"
              required
              @update:model-value="update(question.key, { text: $event })"
            />
            <template #actions>
              <label
                class="flex min-h-15 cursor-pointer items-center justify-center gap-2.5 bg-lilac-50 py-1.5 has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
              >
                <input
                  type="checkbox"
                  class="size-5 shrink-0 outline-none"
                  :checked="question.isRequired"
                  @change="onRequiredChange(question.key, $event)"
                />
                Respuesta obligatoria
              </label>
              <AppButton
                variant="secondary"
                class="grow-[0.4]!"
                :aria-label="`Quitar pregunta ${index + 1}`"
                @click="remove(question.key)"
              >
                Quitar
              </AppButton>
            </template>
          </SplitCard>
        </fieldset>
      </li>
    </ul>

    <AppButton
      variant="secondary"
      data-add-question
      :disabled="questions.length >= MAX_QUESTIONS"
      @click="add"
    >
      Agregar pregunta
    </AppButton>
  </div>
</template>
