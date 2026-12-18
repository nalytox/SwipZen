import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import AppModal from '../../../src/components/ui/AppModal.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

function mountModal(open = true) {
  return mount(AppModal, {
    props: { open, title: 'Confirmar' },
    slots: { default: '<button>Aceptar</button>' },
    attachTo: document.body,
  })
}

describe('AppModal', () => {
  it('se muestra en body como diálogo con título', () => {
    const wrapper = mountModal()
    const dialog = document.body.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.getAttribute('aria-modal')).toBe('true')
    expect(document.body.textContent).toContain('Confirmar')
    wrapper.unmount()
  })

  it('emite update:open con false al presionar Esc', async () => {
    const wrapper = mountModal()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('update:open')).toEqual([[false]])
    wrapper.unmount()
  })

  it('emite update:open con false al hacer clic en el fondo', () => {
    const wrapper = mountModal()
    const backdrop = document.body.querySelector<HTMLElement>('[data-modal-backdrop]')
    backdrop?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(wrapper.emitted('update:open')).toEqual([[false]])
    wrapper.unmount()
  })

  it('cerrado no muestra nada', () => {
    const wrapper = mountModal(false)
    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    wrapper.unmount()
  })
})
