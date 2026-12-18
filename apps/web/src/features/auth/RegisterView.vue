<script setup lang="ts">
import { RegisterInputSchema, type Role } from '@swipzen/shared/common'
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '../../components/ui/AppButton.vue'
import AppIcon from '../../components/ui/AppIcon.vue'
import type { IconName } from '../../components/ui/icons'
import AppInput from '../../components/ui/AppInput.vue'
import { homeRoute } from '../../router/guards'
import { useAuthStore } from '../../stores/auth'
import FormAlert from './FormAlert.vue'
import { apiErrorMessage, fieldErrors, type FieldErrors } from './formErrors'

const ROLE_OPTIONS: { value: Role; label: string; description: string; icon: IconName }[] = [
  {
    value: 'CANDIDATE',
    label: 'Busco empleo',
    description: 'Descubre ofertas y postula con un swipe.',
    icon: 'user',
  },
  {
    value: 'EMPLOYER',
    label: 'Busco talento',
    description: 'Publica ofertas y elige a quién contactar.',
    icon: 'briefcase',
  },
]

const auth = useAuthStore()
const router = useRouter()

const form = reactive<{ email: string; password: string; role: Role | null }>({
  email: '',
  password: '',
  role: null,
})
const errors = ref<FieldErrors>({})
const apiError = ref<string | null>(null)
const submitting = ref(false)

async function submit() {
  apiError.value = null
  const parsed = RegisterInputSchema.safeParse(form)
  if (!parsed.success) {
    errors.value = fieldErrors(parsed.error, {
      email: 'Ingresa un correo válido.',
      role: 'Elige si buscas empleo o talento.',
    })
    return
  }
  errors.value = {}

  submitting.value = true
  try {
    await auth.register(parsed.data)
  } catch (error) {
    apiError.value = apiErrorMessage(error)
    return
  } finally {
    submitting.value = false
  }

  await router.replace(homeRoute(parsed.data.role))
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-bold text-ink">Crear cuenta</h1>
      <p class="text-sm text-ink-muted">Elige cómo quieres usar SwipZen.</p>
    </div>

    <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <FormAlert v-if="apiError" :message="apiError" />

      <fieldset
        class="flex flex-col gap-2"
        :aria-describedby="errors.role ? 'register-role-error' : undefined"
      >
        <legend class="mb-1.5 text-sm font-medium text-ink">¿Qué buscas?</legend>
        <div class="grid grid-cols-2 gap-3">
          <label
            v-for="option in ROLE_OPTIONS"
            :key="option.value"
            class="flex cursor-pointer flex-col gap-1.5 rounded-xl border bg-surface-raised p-3 transition-colors has-checked:border-brand-500 has-checked:bg-brand-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-500"
            :class="errors.role ? 'border-reject' : 'border-line'"
          >
            <input
              v-model="form.role"
              type="radio"
              name="role"
              :value="option.value"
              class="sr-only"
            />
            <AppIcon :name="option.icon" :size="22" class="text-brand-700" />
            <span class="text-sm font-semibold text-ink">{{ option.label }}</span>
            <span class="text-xs text-ink-muted">{{ option.description }}</span>
          </label>
        </div>
        <p v-if="errors.role" id="register-role-error" class="text-sm text-reject">
          {{ errors.role }}
        </p>
      </fieldset>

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
        autocomplete="new-password"
        hint="Mínimo 8 caracteres, con al menos una letra y un número."
        :error="errors.password"
      />
      <AppButton type="submit" :loading="submitting" class="w-full">Crear cuenta</AppButton>
    </form>

    <p class="text-center text-sm text-ink-muted">
      ¿Ya tienes cuenta?
      <RouterLink
        :to="{ name: 'auth.login' }"
        class="rounded font-semibold text-brand-700 hover:underline"
      >
        Ingresar
      </RouterLink>
    </p>
  </div>
</template>
