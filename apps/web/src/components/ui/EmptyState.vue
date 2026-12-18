<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="flex flex-col items-center gap-2 px-6 py-12 text-center">
    <slot name="icon" />
    <h2 class="text-lg font-semibold text-ink">{{ title }}</h2>
    <p v-if="description" class="max-w-xs text-sm text-ink-muted">{{ description }}</p>
    <div v-if="$slots.default" class="mt-3">
      <slot />
    </div>
  </div>
</template>
