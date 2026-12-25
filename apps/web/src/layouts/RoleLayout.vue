<script setup lang="ts">
import type { Role } from '@swipzen/shared/common'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/ui/AppIcon.vue'
import { useNav } from '../composables/useNav'
import { useToast } from '../composables/useToast'
import { LOGIN_PATH } from '../router/guards'
import { useAuthStore } from '../stores/auth'

const props = defineProps<{ role: Role; areaLabel: string }>()

const auth = useAuthStore()
const router = useRouter()
const toast = useToast()
const items = useNav(props.role)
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
  <div class="min-h-dvh md:flex">
    <aside
      class="hidden md:sticky md:top-0 md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:border-r md:border-line md:bg-surface-raised md:p-4"
    >
      <p class="px-3 py-2 text-xl font-bold tracking-tight text-ink">SwipZen</p>
      <nav :aria-label="`Menú de ${areaLabel}`" class="mt-4">
        <ul class="flex flex-col gap-1">
          <li v-for="item in items" :key="item.name">
            <RouterLink
              :to="{ name: item.name }"
              class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted hover:bg-brand-50 hover:text-ink"
              exact-active-class="bg-brand-50 !text-brand-700"
            >
              <AppIcon :name="item.icon" :size="20" />
              {{ item.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>
    </aside>

    <div class="flex min-h-dvh flex-1 flex-col">
      <header
        class="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-surface/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur md:px-8"
      >
        <div class="flex min-h-14 items-center gap-2">
          <span class="text-lg font-bold tracking-tight text-ink md:hidden">SwipZen</span>
          <span class="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
            {{ areaLabel }}
          </span>
        </div>
        <button
          type="button"
          class="min-h-11 rounded-xl px-3 text-sm font-medium text-ink-muted hover:bg-brand-50 hover:text-ink disabled:opacity-60"
          :disabled="loggingOut"
          @click="logout"
        >
          Cerrar sesión
        </button>
      </header>

      <main
        class="flex-1 px-4 pt-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:px-8 md:pt-8 md:pb-8"
      >
        <RouterView />
      </main>
    </div>

    <nav
      :aria-label="`Menú de ${areaLabel}`"
      class="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface-raised/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul class="flex">
        <li v-for="item in items" :key="item.name" class="flex-1">
          <RouterLink
            :to="{ name: item.name }"
            class="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-xs font-medium whitespace-nowrap text-ink-muted"
            exact-active-class="!text-brand-700"
          >
            <AppIcon :name="item.icon" :size="22" />
            {{ item.label }}
          </RouterLink>
        </li>
      </ul>
    </nav>
  </div>
</template>
