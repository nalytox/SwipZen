<script setup lang="ts">
import type { MatchDetail } from '@swipzen/shared/common'
import CandidatePage from '../CandidatePage.vue'
import { formatDate } from '../format'
import { SAMPLE_MATCHES } from '../sample'

function contactLinks({ email, phone }: MatchDetail['counterpartContact']) {
  const links: { label: string; text: string; href: string }[] = []
  if (email) links.push({ label: 'Email', text: email, href: `mailto:${email}` })
  if (phone) links.push({ label: 'Teléfono', text: phone, href: `tel:${phone.replace(/\s/g, '')}` })
  return links
}

const matches = SAMPLE_MATCHES.map((match) => ({
  ...match,
  links: contactLinks(match.counterpartContact),
}))
</script>

<template>
  <CandidatePage title="Matches" description="Empresas con las que ya puedes hablar.">
    <ul class="grid gap-10 pt-3 pl-2 lg:grid-cols-2 lg:pl-0">
      <li v-for="match in matches" :key="match.id">
        <article class="flex flex-wrap items-start gap-x-5 gap-y-4">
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
              Match del {{ formatDate(match.createdAt) }}
            </p>

            <dl v-if="match.links.length > 0" class="mt-5 flex flex-col gap-2.5">
              <div v-for="link in match.links" :key="link.label">
                <dt class="sr-only">{{ link.label }}</dt>
                <dd>
                  <!-- A long address breaks before its @ and not at any letter. -->
                  <a :href="link.href" class="link max-w-full"
                    ><template v-for="part in link.text.split(/(?=@)/)" :key="part"
                      ><wbr />{{ part }}</template
                    ></a
                  >
                </dd>
              </div>
            </dl>
            <p v-else class="mt-3.5 text-sm text-ink-muted">
              Esta empresa todavía no ha publicado datos de contacto.
            </p>
          </div>
        </article>
      </li>
    </ul>
  </CandidatePage>
</template>
