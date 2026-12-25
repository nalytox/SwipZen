<script setup lang="ts">
import { computed } from 'vue'
import AppSpinner from './AppSpinner.vue'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant
    loading?: boolean
    disabled?: boolean
    type?: 'button' | 'submit' | 'reset'
  }>(),
  { variant: 'primary', loading: false, disabled: false, type: 'button' },
)

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 active:bg-brand-800',
  secondary: 'border border-line bg-surface-raised text-ink hover:bg-brand-50 active:bg-brand-100',
  ghost: 'text-brand-700 hover:bg-brand-50 active:bg-brand-100',
  danger: 'bg-reject text-white shadow-sm hover:brightness-95 active:brightness-90',
}

const isDisabled = computed(() => props.disabled || props.loading)

function onClick(event: MouseEvent) {
  if (!isDisabled.value) emit('click', event)
}
</script>

<template>
  <button
    :type="type"
    :disabled="isDisabled"
    :aria-busy="loading || undefined"
    class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
    :class="variantClasses[variant]"
    @click="onClick"
  >
    <AppSpinner v-if="loading" size="sm" />
    <slot />
  </button>
</template>
