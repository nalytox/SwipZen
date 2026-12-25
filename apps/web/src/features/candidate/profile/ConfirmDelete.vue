<script setup lang="ts">
import { ref } from 'vue'
import AppButton from '../../../components/ui/AppButton.vue'
import AppModal from '../../../components/ui/AppModal.vue'
import FormAlert from '../../auth/FormAlert.vue'
import { apiErrorMessage } from '../../auth/formErrors'
import { isNotFound } from './profileItems'

const props = defineProps<{ title: string; name: string; remove: () => Promise<void> }>()
const emit = defineEmits<{ deleted: []; gone: []; close: [] }>()

const apiError = ref<string | null>(null)
const deleting = ref(false)

function close() {
  if (!deleting.value) emit('close')
}

async function confirm() {
  if (deleting.value) return
  apiError.value = null
  deleting.value = true
  try {
    await props.remove()
    emit('deleted')
  } catch (error) {
    if (isNotFound(error)) emit('gone')
    else apiError.value = apiErrorMessage(error)
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <AppModal :open="true" :title="title" @update:open="close">
    <div class="flex flex-col gap-4">
      <p class="text-sm wrap-anywhere text-ink">
        Vas a borrar <strong>{{ name }}</strong>. No podrás recuperarlo.
      </p>
      <FormAlert v-if="apiError" :message="apiError" />
      <div class="flex flex-wrap gap-3 *:flex-1">
        <AppButton variant="secondary" :disabled="deleting" @click="close">Cancelar</AppButton>
        <AppButton variant="danger" :loading="deleting" @click="confirm">Borrar</AppButton>
      </div>
    </div>
  </AppModal>
</template>
