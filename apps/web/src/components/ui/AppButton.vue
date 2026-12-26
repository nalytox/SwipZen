<script setup lang="ts">
import { computed } from 'vue'
import AppSpinner from './AppSpinner.vue'
import { buttonClasses, type ButtonVariant } from './buttonClasses'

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
    class="disabled:pointer-events-none"
    :class="buttonClasses(variant, disabled && !loading)"
    @click="onClick"
  >
    <AppSpinner v-if="loading" size="sm" />
    <slot />
  </button>
</template>
