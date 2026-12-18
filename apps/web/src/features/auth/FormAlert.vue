<script setup lang="ts">
import AppIcon from '../../components/ui/AppIcon.vue'

defineProps<{ message: string }>()
</script>

<template>
  <div
    role="alert"
    class="flex items-start gap-2 rounded-xl border border-reject/30 bg-reject-soft px-3.5 py-3 text-sm text-ink"
  >
    <AppIcon name="alert" :size="18" class="mt-0.5 shrink-0 text-reject" />
    <p>{{ message }}</p>
  </div>
</template>
