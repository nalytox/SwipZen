<script setup lang="ts">
import EmptyState from '../../../components/ui/EmptyState.vue'
import LinkButton from '../../../components/ui/LinkButton.vue'
</script>

<template>
  <EmptyState
    title="No encontramos esta oferta"
    description="Puede que ya no esté publicada o que el enlace esté incompleto."
  >
    <LinkButton :to="{ name: 'candidate.home', query: $route.query }">Volver a explorar</LinkButton>
  </EmptyState>
</template>
