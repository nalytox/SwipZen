<script setup lang="ts">
withDefaults(defineProps<{ label?: string; size?: 'sm' | 'md' | 'lg' }>(), {
  label: 'Cargando',
  size: 'md',
})

const sizeClasses = { sm: 'size-4 border-2', md: 'size-6 border-2', lg: 'size-10 border-[3px]' }
</script>

<template>
  <span role="status" class="inline-flex items-center">
    <span
      class="animate-spin rounded-full border-current border-r-transparent motion-reduce:animate-none"
      :class="sizeClasses[size]"
      aria-hidden="true"
    />
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
