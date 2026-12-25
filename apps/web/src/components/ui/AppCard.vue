<script setup lang="ts">
withDefaults(defineProps<{ as?: string }>(), { as: 'div' })
</script>

<template>
  <component :is="as" class="sheet p-5 sm:p-7">
    <slot />
  </component>
</template>
