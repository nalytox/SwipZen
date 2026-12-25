<script setup lang="ts">
import PageHeader from '../../components/ui/PageHeader.vue'
import SampleNotice from '../../components/ui/SampleNotice.vue'

defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div class="w-full max-w-3xl pb-8">
    <PageHeader :title="title" :description="description" />
    <SampleNotice class="-mt-2 mb-4.5 lg:-mt-4.5 lg:mb-7.5" />
    <slot />
  </div>
</template>
