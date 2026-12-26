<script setup lang="ts">
import { CONTROL, COVER, COVER_LABEL, fieldClasses, labelClasses } from './fieldClasses'
import FieldMessages from './FieldMessages.vue'
import { useFieldIds } from './useFieldIds'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    label: string
    options: { value: string; label: string }[]
    error?: string
    hint?: string
    placeholder?: string
  }>(),
  { error: undefined, hint: undefined, placeholder: 'Selecciona una opción' },
)
const model = defineModel<string>({ default: '' })

const { id, errorId, hintId, describedBy, invalid } = useFieldIds(
  () => props.error,
  () => props.hint,
)
</script>

<template>
  <div :class="fieldClasses(error)">
    <label :for="id" class="pointer-events-none" :class="labelClasses(error)">{{ label }}</label>
    <div class="relative">
      <select
        :id="id"
        v-model="model"
        v-bind="$attrs"
        :aria-invalid="invalid"
        :aria-describedby="describedBy"
        class="appearance-none pr-10.5 text-ellipsis"
        :class="[CONTROL, COVER, COVER_LABEL]"
      >
        <option value="" disabled>{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <svg
        viewBox="0 0 12 6"
        class="pointer-events-none absolute right-0 bottom-4.5 w-3 fill-ink"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 0h12A6 6 0 0 1 0 0z" />
      </svg>
    </div>
    <FieldMessages :error="error" :hint="hint" :error-id="errorId" :hint-id="hintId" />
  </div>
</template>
