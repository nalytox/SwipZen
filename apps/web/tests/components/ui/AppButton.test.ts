import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppButton from '../../../src/components/ui/AppButton.vue'

describe('AppButton', () => {
  it('emite click cuando está habilitado', async () => {
    const wrapper = mount(AppButton, { slots: { default: 'Guardar' } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('con loading queda deshabilitado, muestra el spinner y no emite click', async () => {
    const wrapper = mount(AppButton, { props: { loading: true }, slots: { default: 'Guardar' } })
    const button = wrapper.get('button')
    expect(button.attributes('disabled')).toBeDefined()
    expect(button.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('[role="status"]').exists()).toBe(true)
    await button.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('usa type button por defecto', () => {
    const wrapper = mount(AppButton)
    expect(wrapper.get('button').attributes('type')).toBe('button')
  })

  it.each([
    [undefined, ['bg-ink', 'text-white']],
    ['primary', ['bg-ink', 'text-white']],
    ['secondary', ['bg-lilac-50', 'text-ink']],
    ['danger', ['bg-danger', 'text-white']],
    ['ghost', ['link', 'text-ink']],
  ] as const)('la variante %s lleva sus colores, también cargando', (variant, colors) => {
    for (const loading of [false, true]) {
      const classes = mount(AppButton, { props: { variant, loading } }).classes()
      expect(classes).toEqual(expect.arrayContaining([...colors]))
    }
  })

  it.each(['primary', 'secondary', 'danger'] as const)(
    'deshabilitado, %s queda claro y con el texto suave',
    (variant) => {
      const classes = mount(AppButton, { props: { variant, disabled: true } }).classes()

      expect(classes).toEqual(expect.arrayContaining(['bg-lilac-50', 'text-ink-muted']))
      expect(classes).not.toContain('bg-ink')
      expect(classes).not.toContain('bg-danger')
    },
  )

  it('deshabilitado, el enlace solo cambia su texto', () => {
    const classes = mount(AppButton, { props: { variant: 'ghost', disabled: true } }).classes()

    expect(classes).toEqual(expect.arrayContaining(['link', 'text-ink-muted']))
    expect(classes).not.toContain('bg-lilac-50')
  })
})
