<script setup lang="ts">
import type { ApplicationStatus, Role } from '@swipzen/shared/common'
import { computed } from 'vue'
import HalvesFigure, { type HalfState } from './HalvesFigure.vue'

const props = withDefaults(
  defineProps<{ status: ApplicationStatus; name: string; audience?: Role }>(),
  { audience: 'CANDIDATE' },
)

type Line = {
  phrase: (name: string) => string
  them: HalfState
  you: HalfState
  aligned?: boolean
}

const MATCH: Line = {
  phrase: (name) => `Hiciste Match con ${name}`,
  them: 'full',
  you: 'full',
  aligned: true,
}

// The candidate moves first, so the same status is "your half is in" for one and "theirs is in" for
// the other.
const LINES: Record<Role, Record<ApplicationStatus, Line>> = {
  CANDIDATE: {
    PENDING: { phrase: (name) => `${name} aún no responde`, them: 'outline', you: 'full' },
    ACCEPTED: { phrase: (name) => `Le interesas a ${name}`, them: 'full', you: 'full' },
    MATCH,
    REJECTED: { phrase: (name) => `${name} no siguió contigo`, them: 'none', you: 'faded' },
    WITHDRAWN: { phrase: (name) => `Te retiraste de ${name}`, them: 'none', you: 'outline' },
  },
  EMPLOYER: {
    PENDING: { phrase: () => 'Falta tu respuesta', them: 'full', you: 'outline' },
    ACCEPTED: { phrase: (name) => `Falta que ${name} confirme`, them: 'full', you: 'full' },
    MATCH,
    REJECTED: { phrase: () => 'Rechazaste esta postulación', them: 'faded', you: 'none' },
    WITHDRAWN: { phrase: (name) => `${name} se retiró`, them: 'outline', you: 'none' },
  },
}

const line = computed(() => LINES[props.audience][props.status])
</script>

<template>
  <div class="flex gap-4.5" :class="$slots.default ? 'items-start' : 'items-center'">
    <HalvesFigure
      :them="line.them"
      :you="line.you"
      :aligned="line.aligned"
      :class="{ 'mt-0.5': $slots.default }"
    />
    <div class="min-w-0">
      <slot />
      <p class="text-sm text-ink-muted" :class="{ 'mt-0.75': $slots.default }">
        {{ line.phrase(name) }}
      </p>
    </div>
  </div>
</template>
