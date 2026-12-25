<script setup lang="ts">
import AppButton from './AppButton.vue'
import KiteFigure from './KiteFigure.vue'

withDefaults(defineProps<{ title?: string; description?: string }>(), {
  title: 'Algo salió mal',
  description: undefined,
})

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div role="alert" class="flex items-start justify-between gap-6 py-8">
    <div>
      <h2 class="text-xl font-bold text-ink">{{ title }}</h2>
      <p v-if="description" class="mt-2 max-w-xs text-sm text-ink-muted">{{ description }}</p>
      <AppButton class="mt-5" @click="emit('retry')">Reintentar</AppButton>
    </div>
    <KiteFigure torn />
  </div>
</template>
