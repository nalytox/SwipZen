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

  it('un error va en rojo y lo demás en tinta', async () => {
    vi.useFakeTimers()
    const wrapper = mount(ToastHost)
    const { show } = useToast()
    show('Disponible pronto')
    show('Guardado', 'success')
    show('No pudimos guardar', 'error')
    await wrapper.vm.$nextTick()

    const backgrounds = wrapper
      .findAll('[aria-live] > div')
      .map((toast) => toast.classes().filter((name) => name.startsWith('bg-')))
    expect(backgrounds).toEqual([['bg-ink'], ['bg-ink'], ['bg-danger']])
  })

  it('el botón para cerrar se lee, no es solo un ícono', async () => {
    vi.useFakeTimers()
    const wrapper = mount(ToastHost)
    useToast().show('Guardado')
    await wrapper.vm.$nextTick()

    expect(wrapper.get('button').text()).toBe('Cerrar')
  })
})
