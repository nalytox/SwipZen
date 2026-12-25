<script setup lang="ts">
import type { MatchDetail } from '@swipzen/shared/common'
import AppCard from '../../../components/ui/AppCard.vue'
import CandidatePage from '../CandidatePage.vue'
import { formatDate } from '../format'
import NameAvatar from '../NameAvatar.vue'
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
    <ul class="flex flex-col gap-3">
      <li v-for="match in matches" :key="match.id">
        <AppCard as="article">
          <div class="flex items-start gap-3">
            <NameAvatar :name="match.counterpart.name" />
            <div class="min-w-0">
              <h2 class="font-semibold wrap-break-word text-ink">{{ match.counterpart.name }}</h2>
              <p class="text-sm text-ink-muted">{{ match.jobOffer.title }}</p>
              <p class="mt-1 text-xs text-ink-muted">Match del {{ formatDate(match.createdAt) }}</p>
            </div>
          </div>

          <dl v-if="match.links.length > 0" class="mt-3 border-t border-line pt-2 text-sm">
            <div v-for="link in match.links" :key="link.label" class="flex items-center gap-3">
              <dt class="w-16 shrink-0 text-ink-muted">{{ link.label }}</dt>
              <dd class="min-w-0">
                <a
                  :href="link.href"
                  class="inline-flex min-h-11 items-center font-medium wrap-anywhere text-brand-700 underline underline-offset-2"
                  >{{ link.text }}</a
                >
              </dd>
            </div>
          </dl>
          <p v-else class="mt-3 border-t border-line pt-3 text-sm text-ink-muted">
            Esta empresa todavía no ha publicado datos de contacto.
          </p>
        </AppCard>
      </li>
    </ul>
  </CandidatePage>
</template>
