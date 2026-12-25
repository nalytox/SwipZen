<script setup lang="ts">
import { useToast, type ToastKind } from '../../composables/useToast'
import AppIcon from './AppIcon.vue'
import type { IconName } from './icons'

const { toasts, dismiss } = useToast()

const KIND_STYLES: Record<ToastKind, { icon: IconName; classes: string }> = {
  info: { icon: 'alert', classes: 'bg-ink' },
  success: { icon: 'check', classes: 'bg-ink' },
  error: { icon: 'alert', classes: 'bg-reject' },
}
</script>

<template>
  <div
    aria-live="polite"
    class="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 p-4 pt-[max(1rem,env(safe-area-inset-top))]"
  >
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="pointer-events-auto flex w-full max-w-sm items-start gap-3 px-4 py-3 text-white"
      :class="KIND_STYLES[toast.kind].classes"
    >
      <AppIcon :name="KIND_STYLES[toast.kind].icon" :size="20" class="mt-0.5 shrink-0" />
      <p class="flex-1 text-sm font-semibold">{{ toast.message }}</p>
      <button
        type="button"
        class="-m-2 p-2 outline-white hover:bg-white/15"
        aria-label="Cerrar aviso"
        @click="dismiss(toast.id)"
      >
        <AppIcon name="close" :size="16" />
      </button>
    </div>
  </div>
</template>
