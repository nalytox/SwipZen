<script setup lang="ts">
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'

withDefaults(defineProps<{ title?: string; description?: string }>(), {
  title: 'Algo salió mal',
  description: undefined,
})

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div role="alert" class="flex flex-col items-center gap-2 px-6 py-12 text-center">
    <span class="mb-1 rounded-full bg-reject-soft p-3 text-reject">
      <AppIcon name="alert" />
    </span>
    <h2 class="text-lg font-semibold text-ink">{{ title }}</h2>
    <p v-if="description" class="max-w-xs text-sm text-ink-muted">{{ description }}</p>
    <AppButton variant="secondary" class="mt-3" @click="emit('retry')">Reintentar</AppButton>
  </div>
</template>
