<script setup lang="ts">
import { EmployerProfileSchema, type EmployerProfile } from '@swipzen/shared/employer'
import { computed } from 'vue'
import { fileUrl } from '../../../api/client'
import { buttonClasses } from '../../../components/ui/buttonClasses'
import PaperEmblem from '../../../components/ui/PaperEmblem.vue'
import { useToast } from '../../../composables/useToast'
import { useUpload } from '../../../composables/useUpload'
import FormAlert from '../../auth/FormAlert.vue'

const props = defineProps<{ profile: EmployerProfile }>()
const emit = defineEmits<{ updated: [profile: EmployerProfile]; failed: [] }>()

const toast = useToast()
const { upload, uploading, progress, error } = useUpload()

const label = computed(() => {
  if (uploading.value) return `Subiendo, ${progress.value} %`
  return props.profile.logoFileId ? 'Cambiar logo' : 'Subir logo'
})

async function onFileChange(event: Event) {
  if (!(event.target instanceof HTMLInputElement)) return
  const file = event.target.files?.[0]
  // Otherwise choosing the same file again after an error would not fire a change.
  event.target.value = ''
  if (!file) return

  try {
    const updated = await upload('/employers/me/logo', file, { schema: EmployerProfileSchema })
    toast.show('Actualizaste el logo.', 'success')
    emit('updated', updated)
  } catch {
    // useUpload already left the reason in `error`.
    emit('failed')
  }
}

// Not `disabled`, which would send the keyboard focus back to the start of the page.
function blockWhileUploading(event: MouseEvent) {
  if (uploading.value) event.preventDefault()
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-start gap-4 sm:gap-6">
      <img
        v-if="profile.logoFileId"
        :src="fileUrl(profile.logoFileId)"
        :alt="`Logo de ${profile.companyName}`"
        class="size-20 shrink-0 bg-white object-contain sm:size-28"
      />
      <PaperEmblem v-else :seed="profile.companyName" own class="size-20 sm:size-28" />
      <div class="max-w-full flex-1 basis-32">
        <slot />
        <label
          class="mt-3 cursor-pointer tabular-nums has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink has-aria-disabled:pointer-events-none"
          :class="buttonClasses('secondary')"
        >
          {{ label }}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            class="sr-only"
            :aria-disabled="uploading"
            @click="blockWhileUploading"
            @change="onFileChange"
          />
        </label>
        <p aria-live="polite" class="sr-only">{{ uploading ? 'Subiendo el logo.' : '' }}</p>
      </div>
    </div>
    <FormAlert v-if="error" :message="error" class="mt-4" />
  </div>
</template>
