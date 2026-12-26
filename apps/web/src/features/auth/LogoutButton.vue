<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from '../../composables/useToast'
import { LOGIN_PATH } from '../../router/guards'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const toast = useToast()
const loggingOut = ref(false)

async function logout() {
  loggingOut.value = true
  try {
    await auth.logout()
  } catch {
    toast.show('No pudimos cerrar tu sesión. Inténtalo de nuevo.', 'error')
    return
  } finally {
    loggingOut.value = false
  }
  await router.replace(LOGIN_PATH)
}
</script>

<template>
  <button
    type="button"
    class="link-quiet disabled:opacity-60"
    :disabled="loggingOut"
    @click="logout"
  >
    Cerrar sesión
  </button>
</template>
