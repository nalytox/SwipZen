<script setup lang="ts">
withDefaults(defineProps<{ label?: string; size?: 'sm' | 'md' | 'lg' }>(), {
  label: 'Cargando',
  size: 'md',
})

const sizeClasses = { sm: 'w-5', md: 'w-8', lg: 'w-14' }
</script>

<template>
  <span role="status" class="inline-flex items-center">
    <!-- Drawn already aligned, which is how they stay with reduced motion. -->
    <svg
      viewBox="0 0 30 21"
      class="overflow-visible fill-current"
      :class="sizeClasses[size]"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 10a10 10 0 0 1 20 0z" class="animate-meet-from-left motion-reduce:animate-none" />
      <path
        d="M5 11a10 10 0 0 0 20 0z"
        class="animate-meet-from-right motion-reduce:animate-none"
      />
    </svg>
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
