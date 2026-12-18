<script setup lang="ts">
import { ResetPasswordInputSchema } from '@swipzen/shared/common'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { resetPassword } from '../../api/auth'
import AppButton from '../../components/ui/AppButton.vue'
import AppInput from '../../components/ui/AppInput.vue'
import { useToast } from '../../composables/useToast'
import { LOGIN_PATH } from '../../router/guards'
import FormAlert from './FormAlert.vue'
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
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-bold text-ink">Nueva contraseña</h1>
      <p class="text-sm text-ink-muted">Elige una contraseña que no hayas usado antes.</p>
    </div>

    <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <FormAlert v-if="apiError" :message="apiError" />
      <AppInput
        v-model="password"
        label="Nueva contraseña"
        type="password"
        autocomplete="new-password"
        hint="Mínimo 8 caracteres, con al menos una letra y un número."
        :error="errors.password"
      />
      <AppButton type="submit" :loading="submitting" class="w-full">Guardar contraseña</AppButton>
    </form>

    <RouterLink
      :to="{ name: 'auth.recover' }"
      class="self-center rounded text-sm font-semibold text-brand-700 hover:underline"
    >
      Pedir un enlace nuevo
    </RouterLink>
  </div>
</template>
