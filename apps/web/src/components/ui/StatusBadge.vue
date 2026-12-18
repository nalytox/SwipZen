<script setup lang="ts">
import type { ApplicationStatus } from '@swipzen/shared/common'
import { computed } from 'vue'

const props = defineProps<{ status: ApplicationStatus }>()

const STATUS_STYLES: Record<ApplicationStatus, { label: string; classes: string }> = {
  PENDING: { label: 'Pendiente', classes: 'bg-warning-soft text-warning' },
  ACCEPTED: { label: 'Te aceptaron', classes: 'bg-accept-soft text-accept' },
  REJECTED: { label: 'No seleccionada', classes: 'bg-reject-soft text-reject' },
  WITHDRAWN: { label: 'Retirada', classes: 'bg-line/60 text-ink-muted' },
  MATCH: { label: 'Match', classes: 'bg-brand-500 text-white' },
}

const style = computed(() => STATUS_STYLES[props.status])
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
    :class="style.classes"
    >{{ style.label }}</span
  >
</template>
