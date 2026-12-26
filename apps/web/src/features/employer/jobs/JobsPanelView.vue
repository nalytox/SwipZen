<script setup lang="ts">
import AppCard from '../../../components/ui/AppCard.vue'
import PageHeader from '../../../components/ui/PageHeader.vue'
import SampleNotice from '../../../components/ui/SampleNotice.vue'
import { describeJob } from '../format'
import { SAMPLE_JOBS } from '../sample'
import JobToReview from './JobToReview.vue'

const toReview = SAMPLE_JOBS.filter(({ counts }) => counts.PENDING > 0)
const others = SAMPLE_JOBS.filter(({ counts }) => counts.PENDING === 0)
</script>

<template>
  <div class="pb-8">
    <PageHeader title="Ofertas">
      <RouterLink :to="{ name: 'employer.job.new' }" class="link">Nueva oferta</RouterLink>
    </PageHeader>
    <SampleNotice class="-mt-2 mb-4.5 lg:-mt-4.5 lg:mb-7.5" />

    <div
      class="flex flex-col gap-3.5 lg:flex-row lg:gap-5 *:flex *:min-w-0 *:flex-col *:gap-3.5 lg:*:gap-5"
    >
      <ul v-if="toReview.length > 0" class="lg:flex-[1.72]">
        <li v-for="job in toReview" :key="job.id" class="flex grow">
          <JobToReview :job="job" />
        </li>
      </ul>
      <ul v-if="others.length > 0" class="lg:flex-1">
        <AppCard
          v-for="job in others"
          :key="job.id"
          as="li"
          class="relative transition-[background-color] hover:bg-lilac-100 lg:flex lg:grow lg:flex-col lg:justify-between lg:gap-4 lg:px-8 lg:py-7.5"
        >
          <h2
            class="text-lg font-semibold lg:text-[1.625rem]/[1.06] lg:font-bold lg:tracking-[-0.02em]"
          >
            <!-- The whole block opens the offer, so a finger does not have to aim at the title. -->
            <RouterLink
              :to="{ name: 'employer.applicants', params: { id: job.id } }"
              class="after:absolute after:inset-0"
              >{{ job.title }}</RouterLink
            >
          </h2>
          <p class="mt-1 text-sm text-ink-muted lg:mt-0 lg:text-base">{{ describeJob(job) }}</p>
        </AppCard>
      </ul>
    </div>
  </div>
</template>
