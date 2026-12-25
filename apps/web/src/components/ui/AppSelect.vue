<script setup lang="ts">
import AppIcon from './AppIcon.vue'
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
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-semibold text-ink">{{ label }}</label>
    <div class="relative">
      <select
        :id="id"
        v-model="model"
        v-bind="$attrs"
        :aria-invalid="invalid"
        :aria-describedby="describedBy"
        class="block w-full appearance-none border-[1.5px] bg-white py-2.5 pr-11 pl-3.5 text-base text-ink transition-colors placeholder:text-ink-muted focus:border-ink focus:outline-3 focus:outline-offset-0 focus:outline-brand-300 disabled:cursor-not-allowed disabled:opacity-60 min-h-12"
        :class="error ? 'border-reject' : 'border-brand-400'"
      >
        <option value="" disabled>{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <AppIcon
        name="chevron"
        :size="20"
        class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink"
      />
    </div>
    <FieldMessages :error="error" :hint="hint" :error-id="errorId" :hint-id="hintId" />
  </div>
</template>
