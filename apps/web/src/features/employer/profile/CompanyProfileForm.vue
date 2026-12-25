<script setup lang="ts">
import { EmployerProfileInputSchema, type EmployerProfile } from '@swipzen/shared/employer'
import { nextTick, onMounted, reactive, ref, useTemplateRef } from 'vue'
import { saveOwnProfile } from '../../../api/employer/profile'
import AppButton from '../../../components/ui/AppButton.vue'
import AppCard from '../../../components/ui/AppCard.vue'
import AppInput from '../../../components/ui/AppInput.vue'
import AppTextarea from '../../../components/ui/AppTextarea.vue'
import { useToast } from '../../../composables/useToast'
import FormAlert from '../../auth/FormAlert.vue'
import { apiErrorMessage, fieldErrors, type FieldErrors } from '../../auth/formErrors'

const props = defineProps<{ profile: EmployerProfile | null }>()
const emit = defineEmits<{ saved: [profile: EmployerProfile]; cancel: [] }>()

const toast = useToast()

const form = reactive({
  companyName: props.profile?.companyName ?? '',
  description: props.profile?.description ?? '',
  city: props.profile?.city ?? '',
  country: props.profile?.country ?? '',
  website: props.profile?.website ?? '',
  contactEmail: props.profile?.contactEmail ?? '',
  phone: props.profile?.phone ?? '',
})
const errors = ref<FieldErrors>({})
const apiError = ref<string | null>(null)
const submitting = ref(false)

const root = useTemplateRef<HTMLFormElement>('root')

function focus(selector: string) {
  root.value?.querySelector<HTMLElement>(selector)?.focus()
}

onMounted(() => {
  // The button that opened the form is gone, so keyboard users would lose their place.
  if (props.profile) focus('input')
})

async function submit() {
  apiError.value = null
  const parsed = EmployerProfileInputSchema.safeParse(form)
  if (!parsed.success) {
    errors.value = fieldErrors(parsed.error, { contactEmail: 'Ingresa un correo válido.' })
    await nextTick()
    focus('[aria-invalid]')
    return
  }
  errors.value = {}

  submitting.value = true
  try {
    const saved = await saveOwnProfile(parsed.data)
    toast.show('Guardamos el perfil de tu empresa.', 'success')
    emit('saved', saved)
  } catch (error) {
    apiError.value = apiErrorMessage(error)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form ref="root" class="flex flex-col gap-4" novalidate @submit.prevent="submit">
    <p v-if="!profile" class="max-w-prose text-base text-ink">
      Cuéntales quiénes son a las personas que buscan trabajo. Lo necesitas para publicar ofertas.
    </p>
    <p class="text-sm text-ink-muted">Los campos con * son obligatorios.</p>

    <AppCard class="divide-y divide-line *:py-6 *:first:pt-0 *:last:pb-0">
      <div class="flex flex-col gap-4">
        <AppInput
          v-model="form.companyName"
          label="Nombre de la empresa *"
          autocomplete="organization"
          maxlength="120"
          required
          :error="errors.companyName"
        />
        <AppTextarea
          v-model="form.description"
          label="Descripción"
          hint="Qué hacen y cómo es trabajar con ustedes."
          maxlength="2000"
          :rows="5"
          :error="errors.description"
        />
        <div class="grid gap-4 sm:grid-cols-2">
          <AppInput v-model="form.city" label="Ciudad" maxlength="100" :error="errors.city" />
          <AppInput v-model="form.country" label="País" maxlength="100" :error="errors.country" />
        </div>
        <AppInput
          v-model="form.website"
          label="Sitio web"
          type="url"
          :hint="errors.website ? undefined : 'La dirección completa, con https://'"
          maxlength="300"
          :error="errors.website"
        />
      </div>

      <section class="flex flex-col gap-4">
        <div>
          <h2 class="text-lg font-bold text-ink">Contacto</h2>
          <p class="mt-1 text-sm text-ink-muted">
            El correo y el teléfono solo los ven las personas con las que haces Match. Completa al
            menos uno, para que puedan contactarte.
          </p>
        </div>
        <AppInput
          v-model="form.contactEmail"
          label="Correo de contacto"
          type="email"
          maxlength="254"
          :error="errors.contactEmail"
        />
        <AppInput
          v-model="form.phone"
          label="Teléfono"
          type="tel"
          maxlength="20"
          :error="errors.phone"
        />
      </section>
    </AppCard>

    <!-- Next to the button and not on top, which on a phone is off screen when saving. -->
    <FormAlert v-if="apiError" :message="apiError" />
    <div class="flex flex-wrap gap-3 *:flex-1 sm:justify-end sm:*:flex-none">
      <AppButton v-if="profile" variant="secondary" :disabled="submitting" @click="emit('cancel')">
        Cancelar
      </AppButton>
      <AppButton type="submit" :loading="submitting" class="whitespace-nowrap">
        Guardar perfil
      </AppButton>
    </div>
    <p v-if="!profile" class="text-sm text-ink-muted sm:text-right">
      Al guardar podrás subir el logo.
    </p>
  </form>
</template>
