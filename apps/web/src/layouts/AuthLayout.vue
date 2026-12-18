<script setup lang="ts">
import AppCard from '../components/ui/AppCard.vue'
import AppIcon from '../components/ui/AppIcon.vue'
</script>

<template>
  <div
    class="flex min-h-dvh flex-col items-center bg-gradient-to-b from-brand-50 to-surface px-4 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:justify-center"
  >
    <header class="mb-6 flex flex-col items-center gap-2 text-center">
      <span
        class="flex size-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-card"
      >
        <AppIcon name="cards" :size="26" />
      </span>
      <p class="text-2xl font-bold tracking-tight text-ink">SwipZen</p>
      <p class="text-sm text-ink-muted">Encuentra tu match laboral con un gesto.</p>
    </header>
    <main class="w-full max-w-md">
      <AppCard class="p-6 sm:p-8">
        <RouterView />
      </AppCard>
    </main>
  </div>
</template>
