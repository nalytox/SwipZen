<script setup lang="ts" generic="T extends string">
import { computed, useId } from 'vue'

const props = defineProps<{
  legend: string
  options: { value: T; label: string }[]
  error?: string
  hideLegend?: boolean
}>()
const model = defineModel<T | null>({ default: null })

const id = useId()
const errorId = `${id}-error`

const isAnswered = computed(() => props.options.some(({ value }) => value === model.value))
</script>

<template>
  <fieldset class="min-w-0" :aria-describedby="error ? errorId : undefined">
    <legend
      :class="
        hideLegend
          ? 'sr-only'
          : [
              'mb-1 w-full rounded-t-block px-6 py-5 font-display text-lg font-semibold text-balance [word-spacing:0.05em]',
              isAnswered ? 'bg-lilac-50' : 'bg-lilac',
            ]
      "
    >
      {{ legend }}
    </legend>
    <div
      class="flex flex-wrap gap-1"
      :class="{ '*:first:rounded-bl-block *:last:rounded-br-block': !hideLegend && !error }"
    >
      <!-- Raised with the focus, or the next option would cover part of its outline. -->
      <label
        v-for="option in options"
        :key="option.value"
        class="relative flex min-h-15 flex-1 cursor-pointer items-center justify-center bg-lilac-50 px-2.5 py-1.5 text-center font-semibold transition-[background-color] hover:bg-lilac-100 has-checked:bg-ink has-checked:text-white has-focus-visible:z-10 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
      >
        <input v-model="model" type="radio" :name="id" :value="option.value" class="sr-only" />
        {{ option.label }}
      </label>
    </div>
    <p
      v-if="error"
      :id="errorId"
      class="mt-1 bg-lilac-50 px-6 py-2.5 text-xs text-danger"
      :class="{ 'rounded-b-block': !hideLegend }"
    >
      {{ error }}
    </p>
  </fieldset>
</template>
