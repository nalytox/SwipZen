<script setup lang="ts">
import AppButton from './AppButton.vue'
import EmptyState from './EmptyState.vue'

withDefaults(defineProps<{ title?: string; description?: string }>(), {
  title: 'Algo salió mal',
  description: undefined,
})

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <EmptyState role="alert" :title="title" :description="description">
    <AppButton @click="emit('retry')">Reintentar</AppButton>
  </EmptyState>
</template>
