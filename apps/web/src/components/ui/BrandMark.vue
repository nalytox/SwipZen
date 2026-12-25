<script setup lang="ts">
type BrandTone = 'default' | 'on-lilac' | 'on-ink'

withDefaults(defineProps<{ tone?: BrandTone }>(), { tone: 'default' })

const TONES: Record<BrandTone, { them: string; you: string }> = {
  default: { them: 'fill-vivid', you: 'fill-ink' },
  'on-lilac': { them: 'fill-white', you: 'fill-ink' },
  'on-ink': { them: 'fill-lilac', you: 'fill-white' },
}
</script>

<template>
  <svg viewBox="0 0 30 21" class="shrink-0 overflow-visible" aria-hidden="true" focusable="false">
    <!-- Overflow, because it reaches the edge and a height with decimals would trim it. -->
    <path d="M0 10a10 10 0 0 1 20 0z" :class="TONES[tone].them" />
    <path d="M10 11a10 10 0 0 0 20 0z" :class="TONES[tone].you" />
  </svg>
</template>
