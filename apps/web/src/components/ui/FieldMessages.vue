<script setup lang="ts">
defineProps<{ error?: string; hint?: string; errorId: string; hintId: string }>()
</script>

<template>
  <p v-if="error" :id="errorId" class="mt-0.75 text-xs text-danger">{{ error }}</p>
  <p v-if="hint" :id="hintId" class="mt-1 text-xs text-ink-muted">{{ hint }}</p>
</template>
