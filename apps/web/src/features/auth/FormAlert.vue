<script setup lang="ts">
defineProps<{ message: string }>()
</script>

<template>
  <p role="alert" class="bg-lilac-50 px-6 py-4 font-semibold text-danger">{{ message }}</p>
</template>
