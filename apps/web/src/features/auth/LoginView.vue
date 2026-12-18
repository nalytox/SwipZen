<script setup lang="ts">
import { LoginInputSchema } from '@swipzen/shared/common'
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../../components/ui/AppButton.vue'
import AppInput from '../../components/ui/AppInput.vue'
import { homeRoute, LOGIN_PATH, safeRedirect } from '../../router/guards'
import { useAuthStore } from '../../stores/auth'
import FormAlert from './FormAlert.vue'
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
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-bold text-ink">Ingresar</h1>
      <p class="text-sm text-ink-muted">Qué bueno verte de nuevo.</p>
    </div>

    <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <FormAlert v-if="apiError" :message="apiError" />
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
      <RouterLink
        :to="{ name: 'auth.recover' }"
        class="self-end rounded text-sm font-medium text-brand-700 hover:underline"
      >
        ¿Olvidaste tu contraseña?
      </RouterLink>
      <AppButton type="submit" :loading="submitting" class="w-full">Ingresar</AppButton>
    </form>

    <p class="text-center text-sm text-ink-muted">
      ¿No tienes cuenta?
      <RouterLink
        :to="{ name: 'auth.register' }"
        class="rounded font-semibold text-brand-700 hover:underline"
      >
        Crear cuenta
      </RouterLink>
    </p>
  </div>
</template>
