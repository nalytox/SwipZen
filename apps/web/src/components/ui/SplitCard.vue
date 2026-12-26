<script setup lang="ts">
type SplitTone = 'lilac' | 'soft' | 'fields'

withDefaults(defineProps<{ as?: string; tone?: SplitTone }>(), { as: 'div', tone: 'lilac' })

const TONES: Record<SplitTone, string> = {
  lilac: 'bg-lilac p-6',
  soft: 'bg-lilac-50 p-6',
  // Each field brings its own background, so the corners go on the first one and the last one.
  fields: '*:first:overflow-clip *:first:rounded-t-block',
}
</script>

<template>
  <component :is="as" class="@container flex w-full flex-col gap-1">
    <div
      class="grow"
      :class="[
        TONES[tone],
        $slots.actions
          ? 'rounded-t-block'
          : ['rounded-block', tone === 'fields' && '*:last:overflow-clip *:last:rounded-b-block'],
      ]"
    >
      <slot />
    </div>
    <!-- One above the other when their words do not fit side by side, as with a very large text. -->
    <div
      v-if="$slots.actions"
      class="flex gap-1 *:flex-1 *:rounded-none *:px-2.5 *:first:rounded-bl-block *:last:grow-[1.7] *:last:rounded-br-block @max-[13rem]:flex-col @max-[13rem]:*:first:rounded-none @max-[13rem]:*:last:rounded-b-block"
    >
      <slot name="actions" />
    </div>
  </component>
</template>
