import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ToastHost from '../../../src/components/ui/ToastHost.vue'
import { useToast } from '../../../src/composables/useToast'

afterEach(() => {
  const { toasts, dismiss } = useToast()
  toasts.value.forEach((t) => dismiss(t.id))
  vi.useRealTimers()
})

describe('ToastHost', () => {
  it('muestra los toasts en una región aria-live y permite cerrarlos', async () => {
    vi.useFakeTimers()
    const wrapper = mount(ToastHost)
    expect(wrapper.find('[aria-live="polite"]').exists()).toBe(true)
    useToast().show('Guardado', 'success')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('Guardado')
    await wrapper.get('button[aria-label="Cerrar aviso"]').trigger('click')
    expect(wrapper.text()).not.toContain('Guardado')
  })
})
