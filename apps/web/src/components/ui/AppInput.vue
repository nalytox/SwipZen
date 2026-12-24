<script setup lang="ts">
import FieldMessages from './FieldMessages.vue'
import { useFieldIds } from './useFieldIds'

defineOptions({ inheritAttrs: false })

const props = defineProps<{ label: string; error?: string; hint?: string }>()
const model = defineModel<string>({ default: '' })

// Not v-model: with type="number" it would emit a number, and the model is always text.
function onInput(event: Event) {
  if (event.target instanceof HTMLInputElement) model.value = event.target.value
}

const { id, errorId, hintId, describedBy, invalid } = useFieldIds(
  () => props.error,
  () => props.hint,
)
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium text-ink">{{ label }}</label>
    <input
      :id="id"
      :value="model"
      v-bind="$attrs"
      :aria-invalid="invalid"
      :aria-describedby="describedBy"
      class="block w-full rounded-xl border bg-surface-raised px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-brand-500 focus:outline-2 focus:outline-offset-0 focus:outline-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60 min-h-11"
      :class="error ? 'border-reject' : 'border-line'"
      @input="onInput"
    />
    <FieldMessages :error="error" :hint="hint" :error-id="errorId" :hint-id="hintId" />
  </div>
</template>
