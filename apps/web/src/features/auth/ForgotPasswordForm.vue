<script setup lang="ts">
import { ForgotPasswordInputSchema } from '@swipzen/shared/common'
import { ref } from 'vue'
import { forgotPassword } from '../../api/auth'
import AppButton from '../../components/ui/AppButton.vue'
import AppInput from '../../components/ui/AppInput.vue'
import FormAlert from './FormAlert.vue'
import { apiErrorMessage, fieldErrors, type FieldErrors } from './formErrors'

const email = ref('')
const errors = ref<FieldErrors>({})
const apiError = ref<string | null>(null)
const submitting = ref(false)
const sent = ref(false)

async function submit() {
  apiError.value = null
  const parsed = ForgotPasswordInputSchema.safeParse({ email: email.value })
  if (!parsed.success) {
    errors.value = fieldErrors(parsed.error, { email: 'Ingresa un correo válido.' })
    return
  }
  errors.value = {}

  submitting.value = true
  try {
    await forgotPassword(parsed.data)
    sent.value = true
  } catch (error) {
    apiError.value = apiErrorMessage(error)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-bold text-ink">Recuperar contraseña</h1>
      <p class="text-sm text-ink-muted">Te enviaremos un enlace para crear una nueva.</p>
    </div>

    <!-- Same text whether the account exists or not, so the form does not reveal registered emails. -->
    <p
      v-if="sent"
      role="status"
      class="rounded-xl border border-accept/30 bg-accept-soft px-3.5 py-3 text-sm text-ink"
    >
      Si existe una cuenta con ese correo, te enviamos un enlace para restablecer tu contraseña.
      Revisa también la carpeta de spam.
    </p>

    <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <FormAlert v-if="apiError" :message="apiError" />
      <AppInput
        v-model="email"
        label="Correo"
        type="email"
        autocomplete="email"
        inputmode="email"
        :error="errors.email"
      />
      <AppButton type="submit" :loading="submitting" class="w-full">Enviar enlace</AppButton>
    </form>

    <RouterLink
      :to="{ name: 'auth.login' }"
      class="self-center rounded text-sm font-semibold text-brand-700 hover:underline"
    >
      Volver a ingresar
    </RouterLink>
  </div>
</template>
