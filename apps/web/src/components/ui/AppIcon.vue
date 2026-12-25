<script setup lang="ts">
import { computed } from 'vue'
import { ICONS, type IconName, type IconShape } from './icons'

const props = withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 24 })

const icon = computed<IconShape>(() => ICONS[props.name])
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      v-if="icon.outline"
      :d="icon.outline"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linejoin="round"
    />
    <path v-for="d in icon.solid" :key="d" :d="d" fill="currentColor" />
  </svg>
</template>
