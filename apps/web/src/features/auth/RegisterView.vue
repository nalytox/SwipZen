<script setup lang="ts">
import { RegisterInputSchema, type Role } from '@swipzen/shared/common'
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppInput from '../../components/ui/AppInput.vue'
import ChoiceGroup from '../../components/ui/ChoiceGroup.vue'
import { homeRoute } from '../../router/guards'
import { useAuthStore } from '../../stores/auth'
import AuthForm from './AuthForm.vue'
import AuthScreen from './AuthScreen.vue'
import { apiErrorMessage, fieldErrors, type FieldErrors } from './formErrors'

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: 'CANDIDATE', label: 'Busco empleo' },
  { value: 'EMPLOYER', label: 'Busco talento' },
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
  <AuthScreen title="Crea tu cuenta">
    <AuthForm action="Crear cuenta" :submitting="submitting" :error="apiError" @submit="submit">
      <!-- The whole form fits in one row from xl on, and then the corner is for this group. -->
      <ChoiceGroup
        v-model="form.role"
        legend="¿Qué buscas?"
        hide-legend
        :options="ROLE_OPTIONS"
        :error="errors.role"
        class="mb-1 lg:mb-0 lg:max-xl:basis-full xl:flex xl:flex-none xl:basis-75 xl:flex-col xl:[&>div]:grow xl:[&+div]:rounded-none!"
        :class="
          errors.role ? 'xl:[&>p]:rounded-bl-block' : 'xl:[&_label:first-of-type]:rounded-bl-block'
        "
      />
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
        hint="Mínimo 8 caracteres, con una letra y un número"
        :error="errors.password"
      />
    </AuthForm>
    <template #links>
      <RouterLink :to="{ name: 'auth.login' }" class="link">Ya tengo cuenta</RouterLink>
    </template>
  </AuthScreen>
</template>
