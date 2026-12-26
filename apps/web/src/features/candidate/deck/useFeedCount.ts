import type { FeedFilters } from '@swipzen/shared/candidate'
import { readonly, ref, watch } from 'vue'
import { countFeed } from '../../../api/candidate/feed'

// null while it counts and also if it fails: either way there is no number to show.
export function useFeedCount(filters: () => FeedFilters, decisions: () => number) {
  const count = ref<number | null>(null)

  watch(
    [() => JSON.stringify(filters()), decisions],
    async (_now, _before, onCleanup) => {
      const controller = new AbortController()
      onCleanup(() => controller.abort())
      count.value = null
      try {
        const total = await countFeed(filters(), controller.signal)
        if (!controller.signal.aborted) count.value = total
      } catch {
        // The button works without the number.
      }
    },
    { immediate: true },
  )

  return readonly(count)
}
