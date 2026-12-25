<script setup lang="ts">
import type { Role } from '@swipzen/shared/common'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/ui/AppIcon.vue'
import BrandMark from '../components/ui/BrandMark.vue'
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
      class="hidden bg-brand-200 md:sticky md:top-0 md:z-20 md:flex md:h-dvh md:w-60 md:shrink-0 md:flex-col md:py-5"
    >
      <p class="flex items-center gap-2.5 px-6 text-xl font-bold tracking-tight text-ink">
        <BrandMark class="size-7" />
        SwipZen
      </p>
      <nav :aria-label="`Menú de ${areaLabel}`" class="mt-8">
        <ul class="flex flex-col">
          <li v-for="item in items" :key="item.name">
            <!-- The strip of the current page sticks out of the column, so its end is one layer
                 lighter than the part over the menu. -->
            <RouterLink
              :to="{ name: item.name }"
              class="relative flex min-h-12 items-center gap-3 px-6 text-sm font-semibold text-ink before:absolute before:inset-y-0 before:left-0 before:mix-blend-multiply hover:before:right-0 hover:before:bg-brand-100"
              exact-active-class="before:-right-3! before:bg-brand-200!"
            >
              <AppIcon :name="item.icon" :size="22" class="relative" />
              <span class="relative">{{ item.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
    </aside>

    <div class="flex min-h-dvh min-w-0 flex-1 flex-col">
      <header
        class="top-0 z-30 flex flex-wrap items-center justify-between gap-x-3 bg-surface px-4 pt-[env(safe-area-inset-top)] md:px-10 tall:sticky"
      >
        <p class="flex min-h-14 flex-wrap items-center gap-x-2 text-ink">
          <BrandMark class="size-6 md:hidden" />
          <span class="text-lg font-bold tracking-tight max-[17rem]:sr-only md:hidden"
            >SwipZen</span
          >
          <span class="text-sm text-ink-muted max-[22rem]:sr-only">{{ areaLabel }}</span>
        </p>
        <button
          type="button"
          class="-mr-3 ml-auto min-h-11 px-3 text-sm font-semibold whitespace-nowrap text-ink hover:bg-brand-200 disabled:opacity-60"
          :disabled="loggingOut"
          @click="logout"
        >
          Cerrar sesión
        </button>
      </header>

      <main class="flex-1 px-4 pt-2 pb-[calc(var(--spacing-menu)+2rem)] md:px-10 md:pt-4 md:pb-10">
        <RouterView />
      </main>
    </div>

    <nav
      :aria-label="`Menú de ${areaLabel}`"
      class="fixed inset-x-0 bottom-0 z-30 bg-surface-raised pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul class="flex">
        <li v-for="item in items" :key="item.name" class="flex-1">
          <!-- The text grows with the text size only as far as the five labels fit. -->
          <RouterLink
            :to="{ name: item.name }"
            class="flex min-h-16 flex-col items-center justify-center gap-1 px-[1vw] text-[min(var(--text-xs),4.3vw)] font-semibold font-stretch-condensed whitespace-nowrap text-ink-muted -outline-offset-3"
            exact-active-class="bg-brand-200 !text-ink"
          >
            <AppIcon :name="item.icon" :size="22" />
            {{ item.label }}
          </RouterLink>
        </li>
      </ul>
    </nav>
  </div>
</template>
