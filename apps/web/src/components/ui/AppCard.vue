<script setup lang="ts">
withDefaults(defineProps<{ as?: string }>(), { as: 'div' })
</script>

<template>
  <component :is="as" class="rounded-block bg-lilac-50 px-6 py-5.5">
    <slot />
  </component>
</template>
