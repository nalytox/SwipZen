<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { buttonClasses, type ButtonVariant } from './buttonClasses'

withDefaults(defineProps<{ to: RouteLocationRaw; variant?: ButtonVariant }>(), {
  variant: 'primary',
})
</script>

<template>
  <RouterLink :to="to" :class="buttonClasses(variant)"><slot /></RouterLink>
</template>
