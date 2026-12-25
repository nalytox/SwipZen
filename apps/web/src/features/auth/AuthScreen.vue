<script setup lang="ts">
import BrandLogo from '../../components/ui/BrandLogo.vue'

defineProps<{ title: string }>()
</script>

<template>
  <div class="@container flex flex-1 flex-col">
    <header
      class="mb-1 flex grow flex-col justify-between gap-8 rounded-t-block bg-lilac p-6 lg:p-10"
    >
      <BrandLogo class="w-[min(6.5rem,44cqw)] lg:w-37.5" />
      <!-- As big as in the design, or as big as it fits with a large text. -->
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
