<script setup lang="ts">
// Compact is for the screens of the card, where the title sits next to it.
defineProps<{ title: string; description?: string; compact?: boolean }>()
</script>

<template>
  <header class="@container px-2 pt-6.5 pb-4.5 lg:px-0" :class="{ 'lg:pb-7.5': !compact }">
    <!-- On a phone the page leaves 16 px at each side: with these 8, the title starts at 24. -->
    <div class="flex flex-wrap items-baseline gap-x-4 gap-y-3.5">
      <!-- Focusable, so a screen can bring the focus here when what had it is gone. -->
      <h1
        tabindex="-1"
        class="grow text-2xl text-[length:min(var(--text-2xl),100cqw/6.5)] font-bold wrap-anywhere"
        :class="{ 'lg:text-[3.625rem]/none lg:tracking-[-0.028em]': !compact }"
      >
        {{ title }}
      </h1>
      <slot />
    </div>
    <p v-if="description" class="mt-1.5 text-ink-muted">{{ description }}</p>
  </header>
</template>
