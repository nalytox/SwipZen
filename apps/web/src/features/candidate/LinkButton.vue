<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import LinkButton from '../../components/ui/LinkButton.vue'

defineProps<{ to: RouteLocationRaw }>()
</script>

<template>
  <LinkButton :to="to"><slot /></LinkButton>
</template>
