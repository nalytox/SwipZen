<script setup lang="ts">
import { ResetPasswordInputSchema } from '@swipzen/shared/common'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { resetPassword } from '../../api/auth'
import AppInput from '../../components/ui/AppInput.vue'
import { useToast } from '../../composables/useToast'
import { LOGIN_PATH } from '../../router/guards'
import AuthForm from './AuthForm.vue'
import AuthScreen from './AuthScreen.vue'
import { apiErrorMessage, fieldErrors, type FieldErrors } from './formErrors'

const props = defineProps<{ token: string }>()

const router = useRouter()
const toast = useToast()

const password = ref('')
const errors = ref<FieldErrors>({})
const apiError = ref<string | null>(null)
const submitting = ref(false)

async function submit() {
  apiError.value = null
  const parsed = ResetPasswordInputSchema.safeParse({
    token: props.token,
    password: password.value,
  })
  if (!parsed.success) {
    errors.value = fieldErrors(parsed.error)
    return
  }
  errors.value = {}

  submitting.value = true
  try {
    await resetPassword(parsed.data)
  } catch (error) {
    apiError.value = apiErrorMessage(error)
    return
  } finally {
    submitting.value = false
  }

  toast.show('Tu contraseña se actualizó. Ya puedes ingresar.', 'success')
  await router.replace(LOGIN_PATH)
}
</script>

<template>
  <AuthScreen title="Crea una contraseña nueva">
    <AuthForm
      action="Guardar contraseña"
      :submitting="submitting"
      :error="apiError"
      @submit="submit"
    >
      <AppInput
        v-model="password"
        label="Nueva contraseña"
        type="password"
        autocomplete="new-password"
        hint="Mínimo 8 caracteres, con una letra y un número"
        :error="errors.password"
      />
    </AuthForm>
    <template #links>
      <RouterLink :to="{ name: 'auth.recover' }" class="link">Pedir un enlace nuevo</RouterLink>
    </template>
  </AuthScreen>
</template>
