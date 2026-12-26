import { onScopeDispose, readonly, ref } from 'vue'

// The lg breakpoint. For what must not even be requested on a phone; the rest goes with classes.
export function useIsDesktop() {
  const media = window.matchMedia('(min-width: 64rem)')
  const isDesktop = ref(media.matches)
  const update = () => {
    isDesktop.value = media.matches
  }
  media.addEventListener('change', update)
  onScopeDispose(() => media.removeEventListener('change', update))
  return readonly(isDesktop)
}
