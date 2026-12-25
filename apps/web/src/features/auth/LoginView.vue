<script setup lang="ts">
import { LoginInputSchema } from '@swipzen/shared/common'
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppInput from '../../components/ui/AppInput.vue'
import { homeRoute, LOGIN_PATH, safeRedirect } from '../../router/guards'
import { useAuthStore } from '../../stores/auth'
import AuthForm from './AuthForm.vue'
import AuthScreen from './AuthScreen.vue'
import { apiErrorMessage, fieldErrors, type FieldErrors } from './formErrors'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = reactive({ email: '', password: '' })
const errors = ref<FieldErrors>({})
const apiError = ref<string | null>(null)
const submitting = ref(false)

async function submit() {
  apiError.value = null
  const parsed = LoginInputSchema.safeParse(form)
  if (!parsed.success) {
    errors.value = fieldErrors(parsed.error, {
      email: 'Ingresa un correo válido.',
      password: 'Ingresa tu contraseña.',
    })
    return
  }
  errors.value = {}

  submitting.value = true
  try {
    await auth.login(parsed.data)
  } catch (error) {
    apiError.value = apiErrorMessage(error)
    return
  } finally {
    submitting.value = false
  }

  const fallback = auth.role ? homeRoute(auth.role) : LOGIN_PATH
  await router.replace(safeRedirect(route.query.redirect) ?? fallback)
}
</script>

<template>
  <AuthScreen title="Encuentra tu match laboral con un gesto">
    <AuthForm action="Ingresar" :submitting="submitting" :error="apiError" @submit="submit">
      <AppInput
        v-model="form.email"
        label="Correo"
        type="email"
        autocomplete="email"
        inputmode="email"
        :error="errors.email"
      />
      <AppInput
        v-model="form.password"
        label="Contraseña"
        type="password"
        autocomplete="current-password"
        :error="errors.password"
      />
    </AuthForm>
    <template #links>
      <RouterLink :to="{ name: 'auth.register' }" class="link">Crear cuenta</RouterLink>
      <RouterLink :to="{ name: 'auth.recover' }" class="link-quiet"
        >Olvidé mi contraseña</RouterLink
      >
    </template>
  </AuthScreen>
</template>
