<script setup lang="ts">
import PaperEmblem from '../../components/ui/PaperEmblem.vue'
import type { EmblemKind } from '../../components/ui/emblem'

withDefaults(defineProps<{ name: string; kind?: EmblemKind; own?: boolean }>(), {
  kind: 'company',
})
</script>

<template>
  <PaperEmblem :seed="name" :kind="kind" :own="own" class="size-14" />
</template>
