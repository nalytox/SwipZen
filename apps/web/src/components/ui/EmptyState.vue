<script setup lang="ts">
import SplitCard from './SplitCard.vue'

defineProps<{ title: string; description?: string }>()
</script>

<template>
  <SplitCard tone="soft">
    <!-- On a narrow screen or with a large text, only as big as "encontramos" fits, the longest word
         of these titles. -->
    <h2 class="text-3xl text-[length:min(var(--text-3xl),(100cqw-3rem)/6.2)] font-bold">
      {{ title }}
    </h2>
    <p v-if="description" class="mt-3.5">{{ description }}</p>
    <template v-if="$slots.default" #actions><slot /></template>
  </SplitCard>
</template>
