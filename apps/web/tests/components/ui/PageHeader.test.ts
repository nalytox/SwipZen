import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PageHeader from '../../../src/components/ui/PageHeader.vue'

describe('PageHeader', () => {
  it('muestra el título de la pantalla, su bajada y el enlace de la derecha', () => {
    const wrapper = mount(PageHeader, {
      props: { title: 'Por completar', description: 'Te interesaron y todavía no postulas.' },
      slots: { default: '<a href="#filtros">Filtros</a>' },
    })

    expect(wrapper.get('h1').text()).toBe('Por completar')
    expect(wrapper.get('p').text()).toBe('Te interesaron y todavía no postulas.')
    expect(wrapper.get('a').text()).toBe('Filtros')
  })

  it('sin bajada no deja un párrafo vacío', () => {
    expect(
      mount(PageHeader, { props: { title: 'Matches' } })
        .find('p')
        .exists(),
    ).toBe(false)
  })

  it.each([
    ['crece en escritorio', false, true],
    ['con compact queda igual', true, false],
  ])('el título %s', (_case, compact, grows) => {
    const title = mount(PageHeader, { props: { title: 'Ofertas', compact } }).get('h1')

    expect(title.classes().some((name) => name.startsWith('lg:text-'))).toBe(grows)
  })

  it('una pantalla puede llevar el foco al título', () => {
    const wrapper = mount(PageHeader, { props: { title: 'Matches' }, attachTo: document.body })
    const title = wrapper.get('h1').element

    title.focus()

    expect(document.activeElement).toBe(title)
    wrapper.unmount()
  })
})
