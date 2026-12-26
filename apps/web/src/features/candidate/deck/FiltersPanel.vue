<script setup lang="ts">
import { JOB_CATEGORIES, MODALITIES, type Modality } from '@swipzen/shared/common'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppInput from '../../../components/ui/AppInput.vue'
import AppSelect from '../../../components/ui/AppSelect.vue'
import PageHeader from '../../../components/ui/PageHeader.vue'
import SplitCard from '../../../components/ui/SplitCard.vue'
import { MODALITY_LABELS } from '../format'
import {
  CURRENCIES,
  modalityPhrase,
  NO_FILTERS,
  parseSalary,
  toFeedFilters,
  type DeckFilters,
  type Published,
} from './feedFilters'
import { useFeedCount } from './useFeedCount'

const props = defineProps<{
  filters: DeckFilters
  // Each decision that is over leaves one offer less to count.
  decisions: number
}>()

const emit = defineEmits<{ change: [changes: Partial<DeckFilters>]; close: [] }>()

const TYPING_PAUSE_MS = 500

// AppSelect keeps the empty value for its placeholder, which cannot be chosen again.
const ANY = 'cualquiera'
const anyOption = { value: ANY, label: 'Cualquiera' }
const CATEGORY_OPTIONS = [anyOption, ...JOB_CATEGORIES.map((value) => ({ value, label: value }))]
const CURRENCY_OPTIONS = CURRENCIES.map((value) => ({ value, label: value }))
const PUBLISHED_OPTIONS: { value: Published | typeof ANY; label: string }[] = [
  anyOption as { value: typeof ANY; label: string },
  { value: 'ayer', label: 'Desde ayer' },
  { value: '3-dias', label: 'Últimos 3 días' },
  { value: 'semana', label: 'Última semana' },
]

const TOGGLE =
  'relative flex min-h-15 flex-1 cursor-pointer items-center justify-center px-2.5 py-1.5 text-center font-semibold transition-[background-color] focus-visible:z-10'

function toggleClasses(isPressed: boolean) {
  return [TOGGLE, isPressed ? 'bg-ink text-white' : 'bg-lilac-50 hover:bg-lilac-100']
}

const root = useTemplateRef<HTMLElement>('root')

const count = useFeedCount(
  () => toFeedFilters(props.filters),
  () => props.decisions,
)

const closeLabel = computed(() => {
  if (count.value === null) return 'Ver ofertas'
  if (count.value === 0) return 'Ninguna oferta con estos filtros'
  return count.value === 1 ? 'Ver 1 oferta' : `Ver ${count.value} ofertas`
})

const category = computed({
  get: () => props.filters.category ?? ANY,
  set: (value) =>
    emit('change', { category: JOB_CATEGORIES.find((name) => name === value) ?? null }),
})
const currency = computed({
  get: () => props.filters.currency,
  set: (value) => emit('change', { currency: value }),
})
const published = computed({
  get: () => props.filters.published ?? ANY,
  set: (value) => emit('change', { published: value === ANY ? null : value }),
})

function toggleModality(modality: Modality) {
  const { modalities } = props.filters
  emit('change', {
    modalities: MODALITIES.filter((item) => modalities.includes(item) !== (item === modality)),
  })
}

const salaryText = ref(formatSalaryFrom())
const salaryError = ref<string>()
let salaryTimer: ReturnType<typeof setTimeout> | undefined

// Chilean format: thousands with a dot, as parseSalary reads them.
function formatSalaryFrom() {
  return props.filters.salaryFrom?.toLocaleString('es-CL') ?? ''
}

// Only a pause applies it, not leaving the field: that happens while pressing the button below, and
// the page moving at that moment would make the press miss it.
function onSalaryInput() {
  salaryError.value = undefined
  clearTimeout(salaryTimer)
  salaryTimer = setTimeout(applySalary, TYPING_PAUSE_MS)
}

function applySalary() {
  clearTimeout(salaryTimer)
  const parsed = parseSalary(salaryText.value)
  if ('error' in parsed) {
    salaryError.value = parsed.error
    return false
  }
  salaryError.value = undefined
  if (parsed.value !== props.filters.salaryFrom) emit('change', { salaryFrom: parsed.value })
  return true
}

// What was typed stays as it is: the field only changes if the filter did from outside.
watch(
  () => props.filters.salaryFrom,
  (salaryFrom) => {
    const parsed = parseSalary(salaryText.value)
    if ('error' in parsed || parsed.value !== salaryFrom) resetSalary(formatSalaryFrom())
  },
)

function resetSalary(text: string) {
  clearTimeout(salaryTimer)
  salaryText.value = text
  salaryError.value = undefined
}

function clear() {
  resetSalary('')
  emit('change', NO_FILTERS)
}

function close() {
  if (applySalary()) emit('close')
  else root.value?.querySelector('input')?.focus()
}

// Going back closes the panel without asking, maybe before the pause of the typing ends.
function typedSalary() {
  const parsed = parseSalary(salaryText.value)
  return 'error' in parsed ? undefined : { salaryFrom: parsed.value }
}

defineExpose({ typedSalary })

onMounted(() => root.value?.querySelector('h1')?.focus())
onBeforeUnmount(() => clearTimeout(salaryTimer))
</script>

<template>
  <section ref="root" aria-label="Filtros">
    <PageHeader title="Filtros" compact>
      <button type="button" class="link-quiet" @click="clear">Limpiar</button>
    </PageHeader>

    <!-- Room for the button that is fixed below, or it covers the control that Tab reaches. -->
    <div
      class="flex flex-col gap-3.5 max-lg:tall:[&_:is(button,input,select)]:scroll-mb-[calc(var(--spacing-menu)+8rem)]"
    >
      <div role="group" aria-label="Modalidad" class="@container">
        <div class="rounded-t-block bg-lilac-50 px-6 pt-4.5 pb-4">
          <p class="text-xs text-ink-muted" aria-hidden="true">Modalidad</p>
          <p
            class="mt-0.5 font-display text-lg font-semibold lg:mt-1 lg:text-xl lg:font-bold [word-spacing:0.05em]"
          >
            {{ modalityPhrase(filters.modalities) }}
          </p>
        </div>
        <!-- One above the other with a very large text, as in SplitCard. -->
        <div
          class="mt-1 flex gap-1 *:first:rounded-bl-block *:last:rounded-br-block @max-[15rem]:flex-col @max-[15rem]:*:first:rounded-none @max-[15rem]:*:last:rounded-b-block"
        >
          <button
            v-for="modality in MODALITIES"
            :key="modality"
            type="button"
            :aria-pressed="filters.modalities.includes(modality)"
            :class="toggleClasses(filters.modalities.includes(modality))"
            @click="toggleModality(modality)"
          >
            {{ MODALITY_LABELS[modality] }}
          </button>
        </div>
      </div>

      <SplitCard tone="fields">
        <div class="grid gap-1 @min-[16rem]:grid-cols-[1.6fr_1fr]">
          <AppInput
            v-model="salaryText"
            label="Sueldo desde"
            :error="salaryError"
            placeholder="Cualquiera"
            inputmode="numeric"
            autocomplete="off"
            @input="onSalaryInput"
          />
          <AppSelect v-model="currency" label="Moneda" :options="CURRENCY_OPTIONS" />
        </div>
        <div class="grid gap-x-1 @md:grid-cols-2">
          <AppSelect v-model="category" label="Área" :options="CATEGORY_OPTIONS" />
          <AppSelect v-model="published" label="Publicada" :options="PUBLISHED_OPTIONS" />
        </div>
        <button
          type="button"
          class="mt-1 w-full"
          :aria-pressed="filters.withSalary"
          :class="toggleClasses(filters.withSalary)"
          @click="emit('change', { withSalary: !filters.withSalary })"
        >
          Con sueldo publicado
        </button>
      </SplitCard>
    </div>

    <!-- White, because the fields pass under it when it is fixed over the menu. -->
    <div class="bottom-menu z-10 mt-2 bg-white py-2.5 max-lg:tall:sticky">
      <AppButton class="w-full" :disabled="count === 0" @click="close">{{ closeLabel }}</AppButton>
    </div>
  </section>
</template>
