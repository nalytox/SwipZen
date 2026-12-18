import { computed, useId, type MaybeRefOrGetter, toValue } from 'vue'

// Shared by AppInput, AppTextarea and AppSelect so the label/hint/error wiring stays identical.
export function useFieldIds(
  error: MaybeRefOrGetter<string | undefined>,
  hint: MaybeRefOrGetter<string | undefined>,
) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  const describedBy = computed(() => {
    const ids = [toValue(error) ? errorId : '', toValue(hint) ? hintId : ''].filter(Boolean)
    return ids.length > 0 ? ids.join(' ') : undefined
  })
  const invalid = computed(() => (toValue(error) ? true : undefined))

  return { id, errorId, hintId, describedBy, invalid }
}
