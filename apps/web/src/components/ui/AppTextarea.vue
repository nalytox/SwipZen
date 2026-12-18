<script setup lang="ts">
import FieldMessages from './FieldMessages.vue'
import { useFieldIds } from './useFieldIds'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{ label: string; error?: string; hint?: string; rows?: number }>(),
  { error: undefined, hint: undefined, rows: 4 },
)
const model = defineModel<string>({ default: '' })

const { id, errorId, hintId, describedBy, invalid } = useFieldIds(
  () => props.error,
  () => props.hint,
)
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium text-ink">{{ label }}</label>
    <textarea
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :rows="rows"
      :aria-invalid="invalid"
      :aria-describedby="describedBy"
      class="block w-full rounded-xl border bg-surface-raised px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-brand-500 focus:outline-2 focus:outline-offset-0 focus:outline-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60 resize-y"
      :class="error ? 'border-reject' : 'border-line'"
    />
    <FieldMessages :error="error" :hint="hint" :error-id="errorId" :hint-id="hintId" />
  </div>
</template>
