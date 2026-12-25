<script setup lang="ts">
defineProps<{ torn?: boolean }>()
</script>

<template>
  <svg
    width="112"
    height="148"
    viewBox="0 0 112 148"
    class="isolate shrink-0"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M56 4 62 10V90L56 96 10 50z"
      class="fill-brand-300 mix-blend-multiply"
      :transform="torn ? 'translate(-6 12) rotate(-7 56 50)' : undefined"
    />
    <path
      d="M56 4 102 50 56 96 50 90V10z"
      class="fill-match mix-blend-multiply"
      :transform="torn ? 'translate(8 0) rotate(9 56 50)' : undefined"
    />
    <path
      :d="torn ? 'M44 112C44 124 30 122 34 134' : 'M56 96C60 116 34 122 46 146'"
      fill="none"
      stroke-width="1.75"
      class="stroke-ink"
    />
  </svg>
</template>
