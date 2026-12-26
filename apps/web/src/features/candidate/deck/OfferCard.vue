<script setup lang="ts">
import type { JobOfferCard } from '@swipzen/shared/common'
import { computed, ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { fileUrl } from '../../../api/client'
import CardFace from '../../../components/swipe/CardFace.vue'
import { describePlace, formatSalary } from '../format'
import { useMediaQuery } from './useMediaQuery'

const props = defineProps<{ offer: JobOfferCard; to?: RouteLocationRaw }>()

// It is free text, and only an adjective needs its noun.
const contract = computed(() => {
  const { contractType } = props.offer
  const isAdjective = /^(indefinido|temporal|fijo)$/i.test(contractType)
  return isAdjective ? `Contrato ${contractType.toLowerCase()}` : contractType
})

// In a screen this short the image would push the buttons under the menu.
const isShort = useMediaQuery('(max-height: 639px)')
const hasFailed = ref(false)
const shape = computed(() => {
  const { companyImageFileId, companyImageShape } = props.offer
  return companyImageFileId && !isShort.value && !hasFailed.value ? companyImageShape : null
})
</script>

<template>
  <div class="flex grow basis-0 flex-col gap-1 @max-2xs:basis-auto">
    <!-- It grows up to its height before the face takes the rest, but it is what gives way if the
         face does not fit. With a very large text the screen scrolls, and it keeps its height. -->
    <div
      v-if="shape"
      class="flex shrink-0 grow-999 basis-0 gap-1 @max-2xs:grow-0 @max-2xs:basis-auto"
      :class="
        shape === 'WIDE'
          ? 'max-h-[calc(100cqw/3)] @max-2xs:min-h-[calc(100cqw/3)]'
          : 'min-h-min max-h-[min(50cqw-2px,10.625rem)] lg:max-h-47.5 @max-2xs:max-h-none @max-2xs:flex-col'
      "
    >
      <!-- The box holds the place while the image loads. With a very large text the square one goes
           whole in a low band, or it would leave no room to read. -->
      <div
        class="relative shrink-0 overflow-hidden bg-lilac-50"
        :class="
          shape === 'WIDE'
            ? 'w-full rounded-t-block'
            : 'w-[min(50cqw-2px,10.625rem)] rounded-tl-block lg:w-47.5 @max-2xs:aspect-2/1 @max-2xs:w-full @max-2xs:rounded-tr-block'
        "
      >
        <!-- Without alt, because the name of the company goes next to it. -->
        <img
          v-if="offer.companyImageFileId"
          :src="fileUrl(offer.companyImageFileId)"
          alt=""
          draggable="false"
          class="absolute inset-0 size-full object-cover @max-2xs:object-contain"
          @error="hasFailed = true"
        />
      </div>
      <!-- The background is the one of CardFace. -->
      <div
        v-if="shape === 'SQUARE'"
        class="flex min-w-0 grow flex-col justify-between gap-1 rounded-tr-block bg-[var(--card-color,var(--color-lilac))] px-5 pt-5 pb-4 transition-[background-color] duration-140 motion-reduce:transition-none @max-2xs:rounded-none"
      >
        <p class="line-clamp-3 font-semibold">{{ offer.companyName }}</p>
        <p class="line-clamp-2">{{ describePlace(offer) }}</p>
      </div>
    </div>

    <!-- With the key it measures its title again if the image goes away. The two classes have to win
         over its own ones. -->
    <CardFace
      :key="shape ?? 'plain'"
      :title="offer.title"
      :eyebrow="shape === 'SQUARE' ? null : offer.companyName"
      :summary="offer.summary"
      :to="to"
      :class="{ 'rounded-t-none! pt-5!': shape }"
    >
      <!-- Only as big as "CLP 1.200.000" fits, or a very large text would break the number. -->
      <p
        class="mt-5 font-display text-lg text-[length:min(var(--text-lg),(100cqw-2*var(--inset))/7)] font-semibold text-balance [word-spacing:0.05em] lg:mt-6"
      >
        {{ formatSalary(offer) }}
      </p>
      <p v-if="shape !== 'SQUARE'" class="mt-1.5">{{ describePlace(offer) }}</p>
      <p :class="{ 'mt-1.5': shape === 'SQUARE' }">{{ contract }}</p>
    </CardFace>
  </div>
</template>
