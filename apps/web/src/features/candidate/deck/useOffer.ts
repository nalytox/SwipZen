import type { JobOfferPublic } from '@swipzen/shared/common'
import { onScopeDispose, readonly, ref, shallowRef, watch } from 'vue'
import { getOffer } from '../../../api/candidate/feed'
import { ApiRequestError } from '../../../api/client'
import { apiErrorMessage } from '../../auth/formErrors'

export function useOffer(id: () => string) {
  const offer = shallowRef<JobOfferPublic | null>(null)
  const notFound = ref(false)
  const error = ref<string | null>(null)
  let controller = new AbortController()

  async function load() {
    controller.abort()
    controller = new AbortController()
    const { signal } = controller
    offer.value = null
    notFound.value = false
    error.value = null
    try {
      const found = await getOffer(id(), signal)
      if (!signal.aborted) offer.value = found
    } catch (cause) {
      if (signal.aborted) return
      if (cause instanceof ApiRequestError && cause.code === 'NOT_FOUND') notFound.value = true
      else error.value = apiErrorMessage(cause)
    }
  }

  watch(id, load, { immediate: true })
  onScopeDispose(() => controller.abort())

  return { offer, notFound: readonly(notFound), error: readonly(error), load }
}
