import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import SwipeDeck from '../../../src/components/swipe/SwipeDeck.vue'

type Item = { id: string; title: string }

const items: Item[] = [
  { id: 'a', title: 'Primera' },
  { id: 'b', title: 'Segunda' },
]

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduce && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}

function mountDeck(props: Record<string, unknown> = {}) {
  return mount(SwipeDeck, {
    attachTo: document.body,
    props: { items, label: 'Ofertas', ...props },
    slots: {
      card: `<template #card="{ item }"><p class="card-title">{{ item.title }}</p></template>`,
      empty: '<p class="empty">Sin más</p>',
    },
  })
}

function topCard(wrapper: ReturnType<typeof mountDeck>) {
  return wrapper.get('[data-swipe-card]')
}

beforeEach(() => stubReducedMotion(true))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('SwipeDeck', () => {
  it('muestra la tarjeta de arriba y la siguiente detrás', () => {
    const wrapper = mountDeck()

    expect(topCard(wrapper).text()).toContain('Primera')
    const titles = wrapper.findAll('.card-title').map((t) => t.text())
    expect(titles).toEqual(['Segunda', 'Primera'])
  })

  it('el botón ✓ emite swipe-right con el primer ítem y muestra el segundo', async () => {
    const wrapper = mountDeck()

    await wrapper.get('button[aria-label="Me interesa"]').trigger('click')

    expect(wrapper.emitted('swipe-right')).toEqual([[items[0]]])
    expect(topCard(wrapper).text()).toContain('Segunda')
  })

  it('el botón ✗ emite swipe-left con el ítem de arriba', async () => {
    const wrapper = mountDeck()

    await wrapper.get('button[aria-label="No me interesa"]').trigger('click')

    expect(wrapper.emitted('swipe-left')).toEqual([[items[0]]])
    expect(wrapper.emitted('swipe-right')).toBeUndefined()
  })

  it('al acabarse emite empty y muestra el estado vacío', async () => {
    const wrapper = mountDeck()

    await wrapper.get('button[aria-label="Me interesa"]').trigger('click')
    await wrapper.get('button[aria-label="No me interesa"]').trigger('click')

    expect(wrapper.emitted('empty')).toHaveLength(1)
    expect(wrapper.find('[data-swipe-card]').exists()).toBe(false)
    expect(wrapper.get('.empty').text()).toBe('Sin más')
  })

  it('con items vacío muestra el slot empty', () => {
    const wrapper = mountDeck({ items: [] })

    expect(wrapper.find('.empty').exists()).toBe(true)
    expect(wrapper.find('button').exists()).toBe(false)
  })

  it('permite cambiar las etiquetas de los botones', async () => {
    const wrapper = mountDeck({ acceptLabel: 'Aceptar', rejectLabel: 'Rechazar' })

    await wrapper.get('button[aria-label="Rechazar"]').trigger('click')

    expect(wrapper.emitted('swipe-left')).toEqual([[items[0]]])
    expect(wrapper.find('button[aria-label="Aceptar"]').exists()).toBe(true)
  })

  it('con el teclado deja el foco en la nueva tarjeta de arriba', async () => {
    const wrapper = mountDeck()
    const first = topCard(wrapper)
    ;(first.element as HTMLElement).focus()

    await first.trigger('keydown', { key: 'ArrowRight' })
    await nextTick()

    expect(wrapper.emitted('swipe-right')).toEqual([[items[0]]])
    expect(document.activeElement).toBe(topCard(wrapper).element)
    expect(topCard(wrapper).text()).toContain('Segunda')
  })

  it('expone focus para enfocar la tarjeta de arriba', () => {
    const wrapper = mountDeck()

    wrapper.vm.focus()

    expect(document.activeElement).toBe(topCard(wrapper).element)
  })

  it('vuelve a empezar cuando cambian los items', async () => {
    const wrapper = mountDeck()
    await wrapper.get('button[aria-label="Me interesa"]').trigger('click')

    await wrapper.setProps({ items: [...items] })

    expect(topCard(wrapper).text()).toContain('Primera')
  })

  it('conserva la posición cuando se agregan ítems al final', async () => {
    const wrapper = mountDeck()
    await wrapper.get('button[aria-label="Me interesa"]').trigger('click')

    await wrapper.setProps({ items: [...items, { id: 'c', title: 'Tercera' }] })

    expect(topCard(wrapper).text()).toContain('Segunda')
  })

  it('al agotarse, mostrar ítems agregados al final sigue desde el primero nuevo', async () => {
    const wrapper = mountDeck()
    await wrapper.get('button[aria-label="Me interesa"]').trigger('click')
    await wrapper.get('button[aria-label="Me interesa"]').trigger('click')

    await wrapper.setProps({ items: [...items, { id: 'c', title: 'Tercera' }] })

    expect(topCard(wrapper).text()).toContain('Tercera')
  })

  it('vuelve al inicio cuando la lista se reemplaza por otra distinta', async () => {
    const wrapper = mountDeck()
    await wrapper.get('button[aria-label="Me interesa"]').trigger('click')

    const other: Item[] = [
      { id: 'x', title: 'Otra' },
      { id: 'y', title: 'Más' },
    ]
    await wrapper.setProps({ items: other })

    expect(topCard(wrapper).text()).toContain('Otra')
  })

  it('con animación, emite al terminar la salida de la tarjeta', async () => {
    stubReducedMotion(false)
    vi.useFakeTimers()
    const wrapper = mountDeck()

    await wrapper.get('button[aria-label="Me interesa"]').trigger('click')
    expect(wrapper.emitted('swipe-right')).toBeUndefined()
    expect(topCard(wrapper).attributes('style')).toContain('translateX(')

    await vi.runAllTimersAsync()

    expect(wrapper.emitted('swipe-right')).toEqual([[items[0]]])
    expect(topCard(wrapper).text()).toContain('Segunda')
  })
})
