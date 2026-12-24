<script setup lang="ts">
import type { ApplicationStatus, Role } from '@swipzen/shared/common'
import AppBadge, { type BadgeTone } from './AppBadge.vue'

withDefaults(defineProps<{ status: ApplicationStatus; audience?: Role }>(), {
  audience: 'CANDIDATE',
})

const TONES: Record<ApplicationStatus, BadgeTone> = {
  PENDING: 'warning',
  ACCEPTED: 'accept',
  REJECTED: 'reject',
  WITHDRAWN: 'neutral',
  MATCH: 'brand',
}

const LABELS: Record<Role, Record<ApplicationStatus, string>> = {
  CANDIDATE: {
    PENDING: 'Pendiente',
    ACCEPTED: 'Te aceptaron',
    REJECTED: 'No seleccionada',
    WITHDRAWN: 'Retirada',
    MATCH: 'Match',
  },
  EMPLOYER: {
    PENDING: 'Pendiente',
    ACCEPTED: 'Aceptada',
    REJECTED: 'Rechazada',
    WITHDRAWN: 'Retirada',
    MATCH: 'Match',
  },
}
</script>

<template>
  <AppBadge :tone="TONES[status]">{{ LABELS[audience][status] }}</AppBadge>
</template>
