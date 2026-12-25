<script setup lang="ts">
import type { ApplicationStatus, Role } from '@swipzen/shared/common'
import PairGlyph, { type PairDistance, type PairSide } from './PairGlyph.vue'

withDefaults(defineProps<{ status: ApplicationStatus; audience?: Role }>(), {
  audience: 'CANDIDATE',
})

type Badge = { label: string; you: PairSide; them: PairSide; distance?: PairDistance }

// The candidate moves first, so the same status is "your sheet is in" for one and "theirs is in"
// for the other.
const BADGES: Record<Role, Record<ApplicationStatus, Badge>> = {
  CANDIDATE: {
    PENDING: { label: 'Pendiente', you: 'sheet', them: 'outline' },
    ACCEPTED: { label: 'Te aceptaron', you: 'sheet', them: 'sheet', distance: 'joined' },
    REJECTED: { label: 'No seleccionada', you: 'sheet', them: 'none' },
    WITHDRAWN: { label: 'Retirada', you: 'outline', them: 'none' },
    MATCH: { label: 'Match', you: 'sheet', them: 'sheet', distance: 'crossed' },
  },
  EMPLOYER: {
    PENDING: { label: 'Pendiente', you: 'outline', them: 'sheet' },
    ACCEPTED: { label: 'Aceptada', you: 'sheet', them: 'sheet', distance: 'joined' },
    REJECTED: { label: 'Rechazada', you: 'none', them: 'sheet' },
    WITHDRAWN: { label: 'Retirada', you: 'none', them: 'outline' },
    MATCH: { label: 'Match', you: 'sheet', them: 'sheet', distance: 'crossed' },
  },
}
</script>

<template>
  <span class="inline-flex items-center gap-2 text-sm font-semibold text-ink">
    <PairGlyph
      :you="BADGES[audience][status].you"
      :them="BADGES[audience][status].them"
      :distance="BADGES[audience][status].distance"
    />
    {{ BADGES[audience][status].label }}
  </span>
</template>
