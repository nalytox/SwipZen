<script setup lang="ts">
import BrandMark from '../../components/ui/BrandMark.vue'

defineProps<{ title: string }>()
</script>

<template>
  <div class="@container flex flex-1 flex-col">
    <header
      class="mb-1 flex grow flex-col justify-between gap-8 rounded-t-block bg-lilac p-6 lg:p-10"
    >
      <!-- Both as big as in the design, or as big as they fit with a large text. -->
      <p
        class="flex items-center gap-[0.48em] font-display text-[length:min(1.3125rem,(100cqw-3rem)/6.5)] font-bold lg:text-[1.6875rem] lg:tracking-[-0.02em]"
      >
        <BrandMark tone="on-lilac" class="w-[1.38em]" />
        SwipeZen
      </p>
      <h1
        class="text-[length:min(2.9375rem,(100cqw-3rem)/6.25)]/[0.98] font-bold tracking-[-0.027em] lg:text-[length:min(7.75rem,(100cqw-5rem)/9.3)]/[0.95] lg:tracking-[-0.036em]"
      >
        {{ title }}
      </h1>
    </header>
    <slot />
    <div
      class="flex flex-wrap justify-between gap-x-6 gap-y-3.5 px-6 pt-6 pb-9 lg:justify-start lg:gap-x-9 lg:px-10 lg:pt-7 lg:pb-4"
    >
      <slot name="links" />
    </div>
  </div>
</template>
