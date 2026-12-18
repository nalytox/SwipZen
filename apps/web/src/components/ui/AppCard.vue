<script setup lang="ts">
withDefaults(defineProps<{ as?: string }>(), { as: 'div' })
</script>

<template>
  <component
    :is="as"
    class="rounded-card border border-line/60 bg-surface-raised p-4 shadow-card sm:p-6"
  >
    <slot />
  </component>
</template>
