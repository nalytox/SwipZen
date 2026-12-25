<script setup lang="ts">
import { computed } from 'vue'
import { ICONS, type IconName } from './icons'

const props = withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 24 })

const icon = computed(() => ICONS[props.name])
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      v-if="'line' in icon"
      :d="icon.line"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
    />
    <path v-for="d in icon.layers" v-else :key="d" :d="d" fill="currentColor" fill-opacity="0.6" />
  </svg>
</template>
