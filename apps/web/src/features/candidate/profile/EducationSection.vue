<script setup lang="ts">
import type { Education } from '@swipzen/shared/candidate'
import { nextTick, ref, useTemplateRef } from 'vue'
import { deleteEducation } from '../../../api/candidate/profile'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import { useToast } from '../../../composables/useToast'
import { formatPeriod } from '../format'
import ConfirmDelete from './ConfirmDelete.vue'
import EducationModal from './EducationModal.vue'
import { withItem } from './profileItems'

const educations = defineModel<Education[]>({ required: true })
const emit = defineEmits<{ gone: [] }>()

const toast = useToast()

const editing = ref<Education | 'new' | null>(null)
const deleting = ref<Education | null>(null)

const header = useTemplateRef<HTMLElement>('header')
let opener: HTMLElement | null = null

const nameOf = (item: Education) => `${item.degree} en ${item.institution}`

function openForm(event: MouseEvent, item: Education | 'new') {
  opener = event.currentTarget as HTMLElement
  editing.value = item
}

function openDelete(event: MouseEvent, item: Education) {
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

function onSaved(saved: Education) {
  educations.value = withItem(educations.value, saved)
  void close()
}

function onDeleted({ id }: Education) {
  educations.value = educations.value.filter((item) => item.id !== id)
  toast.show('Borramos tu formación.', 'success')
  void close()
}
</script>

<template>
  <AppCard as="section">
    <div ref="header" class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="font-semibold text-ink">Formación</h2>
      <AppButton variant="secondary" @click="openForm($event, 'new')">Agregar formación</AppButton>
    </div>
    <ul v-if="educations.length > 0" class="mt-2 divide-y divide-line text-sm">
      <li v-for="item in educations" :key="item.id" class="pt-4 pb-2">
        <h3 class="font-medium wrap-anywhere text-ink">{{ item.degree }}</h3>
        <p class="wrap-anywhere text-ink-muted">
          {{ item.institution }}<template v-if="item.field"> · {{ item.field }}</template>
        </p>
        <p class="text-xs text-ink-muted">{{ formatPeriod(item.startDate, item.endDate) }}</p>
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
    <p v-else class="mt-2 text-sm text-ink-muted">Aún no agregas formación.</p>

    <EducationModal
      v-if="editing"
      :education="editing === 'new' ? null : editing"
      @saved="onSaved"
      @gone="emit('gone')"
      @close="close"
    />
    <ConfirmDelete
      v-if="deleting"
      title="Borrar formación"
      :name="nameOf(deleting)"
      :remove="() => deleteEducation(deleting!.id)"
      @deleted="onDeleted(deleting)"
      @gone="emit('gone')"
      @close="close"
    />
  </AppCard>
</template>
