<script setup lang="ts">
import { initials } from './format'

defineProps<{ name: string }>()
</script>

<template>
  <span
    class="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-base font-bold text-brand-700"
    aria-hidden="true"
    >{{ initials(name) }}</span
  >
</template>
