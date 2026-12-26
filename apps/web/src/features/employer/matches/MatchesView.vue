<script setup lang="ts">
import PageHeader from '../../../components/ui/PageHeader.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { formatDay } from '../format'
import { SAMPLE_MATCHES } from '../sample'
</script>

<template>
  <div class="pb-8">
    <PageHeader title="Matches" />
    <SampleNotice class="-mt-2 mb-4.5 lg:-mt-4.5 lg:mb-7.5" />

    <ul class="grid gap-10 pt-3 pl-2 lg:grid-cols-2 lg:pl-0">
      <li
        v-for="match in SAMPLE_MATCHES"
        :key="match.id"
        class="flex flex-wrap items-start gap-x-5 gap-y-4"
      >
        <!-- The two halves, aligned: it is the drawing of a Match. -->
        <div class="flex flex-col gap-1 pt-0.5" aria-hidden="true">
          <span class="h-8 w-16 rounded-t-full bg-lilac" />
          <span class="h-8 w-16 rounded-b-full bg-ink" />
        </div>
        <div class="min-w-0 flex-1 basis-44">
          <h2 class="text-[1.5625rem]/[1.06] font-bold tracking-[-0.02em]">
            {{ match.counterpart.name }}
          </h2>
          <p class="mt-1.25 text-ink-muted">{{ match.jobOffer.title }}</p>
          <p class="mt-0.75 text-sm text-ink-muted">
            Match desde el {{ formatDay(match.createdAt) }}
          </p>
          <p v-if="match.counterpartContact.email" class="mt-5">
            <!-- A long address breaks before its @ and not at any letter. -->
            <a :href="`mailto:${match.counterpartContact.email}`" class="link max-w-full"
              ><template v-for="part in match.counterpartContact.email.split(/(?=@)/)" :key="part"
                ><wbr />{{ part }}</template
              ></a
            >
          </p>
          <p v-if="match.counterpartContact.phone" class="mt-2.5">
            <a :href="`tel:${match.counterpartContact.phone.replaceAll(' ', '')}`" class="link">{{
              match.counterpartContact.phone
            }}</a>
          </p>
        </div>
      </li>
    </ul>
  </div>
</template>
