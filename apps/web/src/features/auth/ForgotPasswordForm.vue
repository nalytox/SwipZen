<script setup lang="ts">
import { ForgotPasswordInputSchema } from '@swipzen/shared/common'
import { ref } from 'vue'
import { forgotPassword } from '../../api/auth'
import AppInput from '../../components/ui/AppInput.vue'
import AuthForm from './AuthForm.vue'
import AuthScreen from './AuthScreen.vue'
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
  <AuthScreen title="Recupera tu contraseña">
    <!-- Same text whether the account exists or not, so the form does not reveal registered emails. -->
    <p v-if="sent" role="status" class="rounded-b-block bg-lilac-50 px-6 py-5.5 lg:px-10">
      Si existe una cuenta con ese correo, te enviamos un enlace para restablecer tu contraseña.
      Revisa también la carpeta de spam.
    </p>
    <AuthForm
      v-else
      action="Enviar enlace"
      :submitting="submitting"
      :error="apiError"
      @submit="submit"
    >
      <AppInput
        v-model="email"
        label="Correo"
        type="email"
        autocomplete="email"
        inputmode="email"
        hint="Te enviaremos un enlace para crear una nueva"
        :error="errors.email"
      />
    </AuthForm>
    <template #links>
      <RouterLink :to="{ name: 'auth.login' }" class="link">Volver a ingresar</RouterLink>
    </template>
  </AuthScreen>
</template>
