<script setup lang="ts">
import BrandMark from '../components/ui/BrandMark.vue'
</script>

<template>
  <div class="flex min-h-dvh flex-col lg:grid lg:grid-cols-[1fr_minmax(30rem,1fr)]">
    <header
      class="relative isolate overflow-hidden px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-20 lg:px-14 lg:py-14"
    >
      <!-- The mark at wall size: the same three strips, cut by the edge of the screen. -->
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        class="absolute inset-0 -z-10 size-full"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 0H100V34H0z" class="fill-brand-200 mix-blend-multiply" />
        <path d="M34 0H72L100 72V100H92z" class="fill-brand-200 mix-blend-multiply" />
        <path d="M0 72H100V100H0z" class="fill-match mix-blend-multiply" />
      </svg>
      <p class="flex flex-wrap items-center gap-x-3 text-2xl font-bold tracking-tight text-ink">
        <BrandMark class="size-9" />
        SwipZen
      </p>
      <p class="mt-6 max-w-[14ch] text-2xl font-bold text-balance text-ink lg:mt-24 lg:text-3xl">
        Encuentra tu match laboral con un gesto.
      </p>
    </header>
    <main
      class="relative -mt-10 flex flex-1 justify-center px-4 pb-[max(2rem,env(safe-area-inset-bottom))] lg:mt-0 lg:items-center lg:px-14"
    >
      <div class="sheet w-full max-w-md self-start p-6 sm:p-8 lg:self-center">
        <RouterView />
      </div>
    </main>
  </div>
</template>
