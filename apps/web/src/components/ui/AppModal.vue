<script setup lang="ts">
import { nextTick, onBeforeUnmount, useId, useTemplateRef, watch } from 'vue'
import AppIcon from './AppIcon.vue'

defineProps<{ title: string }>()
const open = defineModel<boolean>('open', { required: true })

const titleId = useId()
const panel = useTemplateRef<HTMLElement>('panel')
let previouslyFocused: HTMLElement | null = null

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function focusableElements(): HTMLElement[] {
  return panel.value ? Array.from(panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)) : []
}

function close() {
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }
  if (event.key !== 'Tab') return

  const elements = focusableElements()
  const first = elements[0]
  const last = elements[elements.length - 1]
  if (!first || !last) {
    event.preventDefault()
    panel.value?.focus()
    return
  }
  const active = document.activeElement
  if (event.shiftKey && (active === first || active === panel.value)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

function activate() {
  previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
  document.addEventListener('keydown', onKeydown)
  document.body.style.overflow = 'hidden'
  void nextTick(() => (focusableElements()[0] ?? panel.value)?.focus())
}

function deactivate() {
  document.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
  previouslyFocused?.focus()
  previouslyFocused = null
}

watch(open, (isOpen) => (isOpen ? activate() : deactivate()), { immediate: true })
onBeforeUnmount(() => {
  if (open.value) deactivate()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      data-modal-backdrop
      class="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4"
      @click.self="close"
    >
      <div
        ref="panel"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        tabindex="-1"
        class="max-h-[90dvh] w-full overflow-y-auto rounded-t-card bg-surface-raised p-5 shadow-card sm:max-w-md sm:rounded-card sm:p-6"
      >
        <header class="mb-4 flex items-start justify-between gap-4">
          <h2 :id="titleId" class="text-lg font-semibold text-ink">{{ title }}</h2>
          <button
            type="button"
            class="-m-2 rounded-full p-2 text-ink-muted hover:bg-brand-50 hover:text-ink"
            aria-label="Cerrar"
            @click="close"
          >
            <AppIcon name="close" :size="20" />
          </button>
        </header>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
