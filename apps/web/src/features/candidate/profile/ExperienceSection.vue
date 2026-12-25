<script setup lang="ts">
import type { Experience } from '@swipzen/shared/candidate'
import { nextTick, ref, useTemplateRef } from 'vue'
import { deleteExperience } from '../../../api/candidate/profile'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import { useToast } from '../../../composables/useToast'
import { formatPeriod } from '../format'
import ConfirmDelete from './ConfirmDelete.vue'
import ExperienceModal from './ExperienceModal.vue'
import { withItem } from './profileItems'

const experiences = defineModel<Experience[]>({ required: true })
const emit = defineEmits<{ gone: [] }>()

const toast = useToast()

const editing = ref<Experience | 'new' | null>(null)
const deleting = ref<Experience | null>(null)

const header = useTemplateRef<HTMLElement>('header')
let opener: HTMLElement | null = null

const nameOf = (item: Experience) => `${item.position} en ${item.company}`

function openForm(event: MouseEvent, item: Experience | 'new') {
  opener = event.currentTarget as HTMLElement
  editing.value = item
}

function openDelete(event: MouseEvent, item: Experience) {
  opener = event.currentTarget as HTMLElement
  deleting.value = item
}

async function close() {
  editing.value = null
  deleting.value = null
  await nextTick()
  // AppModal already gives the focus back, but reordering the list drops it and deleting an item
  // takes its button away.
  const target = opener?.isConnected ? opener : header.value?.querySelector('button')
  target?.focus()
}

function onSaved(saved: Experience) {
  experiences.value = withItem(experiences.value, saved)
  void close()
}

function onDeleted({ id }: Experience) {
  experiences.value = experiences.value.filter((item) => item.id !== id)
  toast.show('Borramos tu experiencia.', 'success')
  void close()
}
</script>

<template>
  <AppCard as="section">
    <div ref="header" class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-semibold text-ink">Experiencia</h2>
      <AppButton variant="secondary" @click="openForm($event, 'new')"
        >Agregar experiencia</AppButton
      >
    </div>
    <ul v-if="experiences.length > 0" class="mt-2 divide-y divide-line text-sm">
      <li v-for="item in experiences" :key="item.id" class="pt-4 pb-2">
        <h3 class="font-medium wrap-anywhere text-ink">{{ item.position }}</h3>
        <p class="wrap-anywhere text-ink-muted">{{ item.company }}</p>
        <p class="text-xs text-ink-muted">{{ formatPeriod(item.startDate, item.endDate) }}</p>
        <p v-if="item.description" class="mt-1 wrap-anywhere whitespace-pre-line text-ink">
          {{ item.description }}
        </p>
        <div class="-ml-5 flex">
          <AppButton
            variant="ghost"
            :aria-label="`Editar ${nameOf(item)}`"
            @click="openForm($event, item)"
          >
            Editar
          </AppButton>
          <AppButton
            variant="ghost"
            :aria-label="`Borrar ${nameOf(item)}`"
            @click="openDelete($event, item)"
          >
            Borrar
          </AppButton>
        </div>
      </li>
    </ul>
    <p v-else class="mt-2 text-sm text-ink-muted">Aún no agregas experiencia.</p>

    <ExperienceModal
      v-if="editing"
      :experience="editing === 'new' ? null : editing"
      @saved="onSaved"
      @gone="emit('gone')"
      @close="close"
    />
    <ConfirmDelete
      v-if="deleting"
      title="Borrar experiencia"
      :name="nameOf(deleting)"
      :remove="() => deleteExperience(deleting!.id)"
      @deleted="onDeleted(deleting)"
      @gone="emit('gone')"
      @close="close"
    />
  </AppCard>
</template>
