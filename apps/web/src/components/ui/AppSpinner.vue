<script setup lang="ts">
withDefaults(defineProps<{ label?: string; size?: 'sm' | 'md' | 'lg' }>(), {
  label: 'Cargando',
  size: 'md',
})

const sizeClasses = { sm: '*:size-2.5', md: '*:size-4', lg: '*:size-7' }
</script>

<template>
  <span role="status" class="inline-flex items-center">
    <!-- Two sheets that cross and part: where they overlap, the color doubles. -->
    <span
      class="inline-flex *:bg-current *:opacity-55 motion-reduce:*:animate-none"
      :class="sizeClasses[size]"
      aria-hidden="true"
    >
      <span class="animate-cross-right" />
      <span class="animate-cross-left" />
    </span>
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
