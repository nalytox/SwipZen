<script setup lang="ts">
import type { JobOfferCard, Modality } from '@swipzen/shared/common'
import { computed } from 'vue'
import AppIcon from '../../../components/ui/AppIcon.vue'

const props = defineProps<{ offer: JobOfferCard }>()

const MODALITY_LABELS: Record<Modality, string> = {
  ONSITE: 'Presencial',
  HYBRID: 'Híbrido',
  REMOTE: 'Remoto',
}

const BANNERS = [
  'from-brand-500 to-brand-700',
  'from-accept to-brand-600',
  'from-warning to-reject',
  'from-brand-600 to-ink',
] as const

const banner = computed(() => {
  const seed = [...props.offer.companyName].reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return BANNERS[seed % BANNERS.length]
})

const initials = computed(() =>
  props.offer.companyName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join(''),
)

const salary = computed(() => {
  const { salaryMin, salaryMax, salaryCurrency } = props.offer
  if (!salaryCurrency || (salaryMin === null && salaryMax === null)) return 'Sueldo a convenir'
  const money = new Intl.NumberFormat('es-419', {
    style: 'currency',
    currency: salaryCurrency,
    maximumFractionDigits: 0,
  })
  if (salaryMin !== null && salaryMax !== null) {
    return `${money.format(salaryMin)} – ${money.format(salaryMax)}`
  }
  if (salaryMin !== null) return `Desde ${money.format(salaryMin)}`
  return `Hasta ${money.format(salaryMax ?? 0)}`
})
</script>

<template>
  <article
    class="h-full overflow-hidden rounded-card border border-line/60 bg-surface-raised shadow-card"
  >
    <div class="relative h-36 bg-linear-to-br sm:h-44" :class="banner">
      <span
        class="absolute -bottom-7 left-5 grid size-14 place-items-center rounded-2xl border-4 border-surface-raised bg-surface-raised text-lg font-bold text-brand-700 shadow-card"
        aria-hidden="true"
        >{{ initials }}</span
      >
    </div>

    <div class="flex flex-col gap-3 px-5 pt-10 pb-6">
      <div>
        <h2 class="text-xl leading-tight font-bold text-ink">{{ offer.title }}</h2>
        <p class="mt-1 text-sm font-medium text-ink-muted">{{ offer.companyName }}</p>
      </div>

      <ul class="flex flex-wrap gap-2 text-xs font-medium text-ink">
        <li class="rounded-full bg-brand-50 px-2.5 py-1 text-brand-700">
          {{ MODALITY_LABELS[offer.modality] }}
        </li>
        <li class="rounded-full bg-surface px-2.5 py-1">{{ offer.location }}</li>
        <li class="rounded-full bg-surface px-2.5 py-1">{{ offer.contractType }}</li>
        <li class="rounded-full bg-surface px-2.5 py-1">{{ offer.category }}</li>
      </ul>

      <p class="flex items-center gap-2 text-base font-semibold text-brand-700">
        <AppIcon name="briefcase" :size="18" />
        {{ salary }}
      </p>

      <p class="line-clamp-4 text-sm leading-relaxed text-ink-muted">{{ offer.summary }}</p>
    </div>
  </article>
</template>
