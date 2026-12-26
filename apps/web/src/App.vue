<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppSpinner from './components/ui/AppSpinner.vue'
import ErrorState from './components/ui/ErrorState.vue'
import ToastHost from './components/ui/ToastHost.vue'

const route = useRoute()
const loadFailed = ref(false)

// No route is current until the first navigation ends, and that one waits for the session refresh.
const hasRoute = computed(() => route.matched.length > 0)

useRouter()
  .isReady()
  .catch(() => {
    loadFailed.value = true
  })

function reload() {
  window.location.reload()
}
</script>

<template>
  <RouterView v-if="hasRoute" />
  <main v-else class="flex min-h-dvh items-center justify-center p-4">
    <ErrorState
      v-if="loadFailed"
      class="max-w-md"
      title="No pudimos cargar la página"
      description="Revisa tu conexión e inténtalo de nuevo."
      @retry="reload"
    />
    <AppSpinner v-else size="lg" />
  </main>
  <ToastHost />
</template>
