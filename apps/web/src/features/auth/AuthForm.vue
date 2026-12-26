<script setup lang="ts">
import AppButton from '../../components/ui/AppButton.vue'
import FormAlert from './FormAlert.vue'

defineProps<{ action: string; submitting: boolean; error: string | null }>()
const emit = defineEmits<{ submit: [] }>()

// Larger than in the rest of the app. The control still covers its whole field (see fieldClasses).
const WIDE_FIELDS = [
  'lg:*:[div]:min-h-24 lg:*:[div]:pt-5.5 lg:*:[div]:pb-4 lg:*:[div]:pl-10',
  'lg:[&>div>label]:text-[0.9375rem] lg:[&>div>input]:text-[1.3125rem]',
  'lg:[&>div>input]:-mt-10.5 lg:[&>div>input]:pt-11 lg:[&>div>input]:-mb-5 lg:[&>div>input]:pb-5',
  'lg:[&>div>input]:-ml-10 lg:[&>div>input]:w-[calc(100%+3.625rem)] lg:[&>div>input]:pl-10',
]
</script>

<template>
  <form class="flex flex-col gap-1" novalidate @submit.prevent="emit('submit')">
    <FormAlert v-if="error" :message="error" class="lg:px-10" />
    <!-- In one row, the first field and the button share the bottom corners of the block. -->
    <div
      class="flex flex-col lg:flex-row lg:flex-wrap lg:gap-1 lg:*:flex-1 lg:*:[div]:first-of-type:overflow-clip lg:*:[div]:first-of-type:rounded-bl-block"
      :class="WIDE_FIELDS"
    >
      <slot />
      <AppButton
        type="submit"
        :loading="submitting"
        class="mt-1 rounded-t-none lg:mt-0 lg:max-w-90 lg:rounded-bl-none lg:text-lg/normal"
      >
        {{ action }}
      </AppButton>
    </div>
  </form>
</template>
