import { computed, onScopeDispose } from 'vue'
import {
  isNavigationFailure,
  NavigationFailureType,
  onBeforeRouteLeave,
  onBeforeRouteUpdate,
  useRoute,
  useRouter,
  type LocationQuery,
  type RouteLocationRaw,
} from 'vue-router'
import { readFilters, writeFilters, type DeckFilters } from './feedFilters'

const HOME = 'candidate.home'
const PANEL = 'filtros'

const hasPanel = (query: LocationQuery) => query[PANEL] === '1'

function deckLocation(filters: DeckFilters, isOpen: boolean) {
  return { name: HOME, query: { ...writeFilters(filters), ...(isOpen && { [PANEL]: '1' }) } }
}

// The filters live in the address: they survive a detail, a reload and the back button, and do not
// stay for the next account.
// `typed` is what the open panel has not applied yet.
export function useFilterRoute(typed: () => Partial<DeckFilters> | undefined) {
  const route = useRoute()
  const router = useRouter()
  const { history } = router.options

  const filters = computed(() => readFilters(route.query))
  const isOpen = computed(() => hasPanel(route.query))

  let isGoingBack = false
  // Another navigation is on its way, and one of ours would cancel it.
  let isMoving = false

  function settle() {
    isGoingBack = false
    isMoving = false
  }

  const cleanups = [
    history.listen((_to, _from, { direction }) => {
      isGoingBack = direction === 'back'
    }),
    router.afterEach((_to, _from, failure) => {
      // Canceled by a newer navigation, which is still on its way.
      if (!isNavigationFailure(failure, NavigationFailureType.cancelled)) settle()
    }),
    // With a handler the router no longer logs the error by itself.
    router.onError((error) => {
      settle()
      console.error(error)
    }),
  ]
  onScopeDispose(() => cleanups.forEach((cleanup) => cleanup()))

  onBeforeRouteLeave(() => {
    isMoving = true
  })

  // Behind the open panel there is an entry with the filters from before. They were already applied,
  // so going back only closes the panel and that entry takes the current ones.
  onBeforeRouteUpdate((to, from) => {
    if (!isGoingBack || !hasPanel(from.query) || hasPanel(to.query)) return
    const kept = deckLocation({ ...readFilters(from.query), ...typed() }, false)
    if (router.resolve(kept).fullPath !== to.fullPath) return { ...kept, replace: true }
  })

  let last: Promise<unknown> = Promise.resolve()

  // One after the other, so that each change starts from what the previous one left.
  function enqueue(step: () => unknown) {
    last = last
      .then(() => (route.name === HOME && !isMoving ? step() : undefined))
      // Already logged above. A failed change must not stop the next ones.
      .catch(() => {})
    return last
  }

  async function update(changes: Partial<DeckFilters>) {
    await enqueue(async () => {
      const { scrollX, scrollY } = window
      await router.replace(deckLocation({ ...filters.value, ...changes }, isOpen.value))
      // The router goes to the top after every navigation, but with the panel open this is still
      // the same screen, unless it is already closing.
      requestAnimationFrame(() => {
        if (isOpen.value && !isMoving && window.scrollY !== scrollY)
          window.scrollTo(scrollX, scrollY)
      })
    })
  }

  async function close() {
    await enqueue(() => {
      if (!isOpen.value) return
      const { back } = history.state
      const previous = typeof back === 'string' ? router.resolve(back) : undefined
      if (previous?.name !== HOME || hasPanel(previous.query)) {
        return router.replace(deckLocation(filters.value, false))
      }
      // Back to the entry the panel was opened from, or it would be there twice.
      isMoving = true
      router.back()
    })
  }

  return {
    filters,
    isOpen,
    openLocation: computed(() => deckLocation(filters.value, true)),
    offerLocation: (id: string): RouteLocationRaw => ({
      name: 'candidate.offer',
      params: { id },
      query: writeFilters(filters.value),
    }),
    update,
    close,
  }
}
