<script setup lang="ts">
import SampleNotice from '../../components/ui/SampleNotice.vue'

defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="mx-auto flex w-full max-w-2xl flex-col gap-4">
    <header>
      <h1 class="text-2xl leading-tight font-bold text-balance text-ink">{{ title }}</h1>
      <p v-if="description" class="mt-1 text-sm text-ink-muted">{{ description }}</p>
    </header>
    <SampleNotice />
    <slot />
  </div>
</template>
