<script setup lang="ts">
import KiteFigure from './KiteFigure.vue'

defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="flex items-start justify-between gap-6 py-8">
    <div>
      <h2 class="text-xl font-bold text-ink">{{ title }}</h2>
      <p v-if="description" class="mt-2 max-w-xs text-sm text-ink-muted">{{ description }}</p>
      <div v-if="$slots.default" class="mt-5">
        <slot />
      </div>
    </div>
    <slot name="icon">
      <KiteFigure />
    </slot>
  </div>
</template>
