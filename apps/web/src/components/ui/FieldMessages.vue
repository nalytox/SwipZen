<script setup lang="ts">
defineProps<{ error?: string; hint?: string; errorId: string; hintId: string }>()
</script>

<template>
  <p v-if="error" :id="errorId" class="flex items-start gap-1 text-sm text-reject">
    {{ error }}
  </p>
  <p v-if="hint" :id="hintId" class="text-sm text-ink-muted">{{ hint }}</p>
</template>
