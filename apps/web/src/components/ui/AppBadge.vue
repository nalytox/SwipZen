<script lang="ts">
export type BadgeTone = 'neutral' | 'warning' | 'accept' | 'reject' | 'brand'
</script>

<script setup lang="ts">
withDefaults(defineProps<{ tone?: BadgeTone }>(), { tone: 'neutral' })

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-brand-50 text-ink-muted',
  warning: 'bg-warning-soft text-warning',
  accept: 'bg-accept-soft text-accept',
  reject: 'bg-reject-soft text-reject',
  brand: 'bg-brand-700 text-white',
}
</script>

<template>
  <span class="inline-flex items-center px-2 py-0.5 text-xs font-semibold" :class="TONES[tone]"
    ><slot
  /></span>
</template>
