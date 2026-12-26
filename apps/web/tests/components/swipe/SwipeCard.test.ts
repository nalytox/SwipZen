import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SwipeCard from '../../../src/components/swipe/SwipeCard.vue'

const MATCHED = 'translateX(var(--halves-gap))'

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: reduce }))
}

function mountCard() {
  return mount(SwipeCard, {
    attachTo: document.body,
    props: { threshold: 92 },
    slots: { default: '<p>Contenido</p>' },
  })
}

async function pointer(wrapper: VueWrapper, type: string, clientX: number) {
  wrapper.element.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX }))
  await wrapper.vm.$nextTick()
}

async function drag(wrapper: VueWrapper, deltaX: number) {
  await pointer(wrapper, 'pointerdown', 0)
  await pointer(wrapper, 'pointermove', deltaX)
}

const transform = (wrapper: VueWrapper) => (wrapper.element as HTMLElement).style.transform
const color = (wrapper: VueWrapper) =>
  (wrapper.element as HTMLElement).style.getPropertyValue('--card-color')
const isInk = (wrapper: VueWrapper) => wrapper.get('[data-half]').classes().includes('bg-ink')

beforeEach(() => {
  vi.useFakeTimers()
  stubReducedMotion(false)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('SwipeCard', () => {
  it('es enfocable y muestra su contenido', () => {
    const wrapper = mountCard()

    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.text()).toBe('Contenido')
  })

  it('hacia la derecha sigue al dedo, sin girar, y desde los 92 px queda en el calce', async () => {
    const wrapper = mountCard()

    await drag(wrapper, 91)
    expect(transform(wrapper)).toBe('translateX(91px)')
    expect(isInk(wrapper)).toBe(false)

    await pointer(wrapper, 'pointermove', 92)
    expect(transform(wrapper)).toBe(MATCHED)
    expect(isInk(wrapper)).toBe(true)

    await pointer(wrapper, 'pointermove', 240)
    expect(transform(wrapper)).toBe(MATCHED)

    await pointer(wrapper, 'pointermove', 60)
    expect(transform(wrapper)).toBe('translateX(60px)')
    expect(isInk(wrapper)).toBe(false)
  })

  it('hacia la izquierda sigue al dedo y se aclara con el avance', async () => {
    const wrapper = mountCard()
    expect(color(wrapper)).toContain('--color-lilac-100) 0%')

    await drag(wrapper, -46)
    expect(transform(wrapper)).toBe('translateX(-46px)')
    expect(color(wrapper)).toContain('--color-lilac-100) 50%')
    expect(wrapper.attributes('data-pull')).toBeUndefined()

    await pointer(wrapper, 'pointermove', -150)
    expect(transform(wrapper)).toBe('translateX(-150px)')
    expect(color(wrapper)).toContain('--color-lilac-100) 100%')
    expect(wrapper.attributes('data-pull')).toBe('left')
    expect(isInk(wrapper)).toBe(false)
  })

  it('si se suelta antes, vuelve a su lugar sin decidir', async () => {
    const wrapper = mountCard()

    await drag(wrapper, 91)
    await pointer(wrapper, 'pointerup', 91)

    expect(transform(wrapper)).toBe('translateX(0px)')
    expect(wrapper.emitted('swipe')).toBeUndefined()
  })

  it.each([
    ['right', 840, 120],
    ['left', 280, -120],
  ])('al soltar hacia %s decide al tiro y se va a los %i ms', async (dir, leavesAt, deltaX) => {
    const wrapper = mountCard()

    await drag(wrapper, deltaX)
    expect(wrapper.emitted('swipe')).toBeUndefined()
    await pointer(wrapper, 'pointerup', deltaX)

    expect(wrapper.emitted('swipe')).toEqual([[dir]])
    await vi.advanceTimersByTimeAsync(leavesAt - 1)
    expect(wrapper.emitted('gone')).toBeUndefined()
    await vi.advanceTimersByTimeAsync(1)
    expect(wrapper.emitted('gone')).toHaveLength(1)
    expect(wrapper.emitted('swipe')).toHaveLength(1)
  })

  it('con el botón o el teclado hace el mismo recorrido: calza, espera y sale', async () => {
    const wrapper = mountCard()

    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('swipe')).toEqual([['right']])
    expect(transform(wrapper)).toBe(MATCHED)
    expect(isInk(wrapper)).toBe(true)

    await vi.advanceTimersByTimeAsync(559)
    expect(transform(wrapper)).toBe(MATCHED)
    await vi.advanceTimersByTimeAsync(1)
    expect(transform(wrapper)).toContain('100vw')
    expect((wrapper.element as HTMLElement).style.opacity).toBe('0')

    await vi.advanceTimersByTimeAsync(280)
    expect(wrapper.emitted('gone')).toHaveLength(1)
  })

  it('mientras sale, otra flecha u otro arrastre no deciden de nuevo ni la mueven', async () => {
    const wrapper = mountCard()
    await wrapper.trigger('keydown', { key: 'ArrowRight' })

    await vi.advanceTimersByTimeAsync(300)
    await wrapper.trigger('keydown', { key: 'ArrowLeft' })
    await drag(wrapper, -150)
    expect(transform(wrapper)).toBe(MATCHED)
    expect(color(wrapper)).toContain('--color-lilac-100) 0%')
    await pointer(wrapper, 'pointerup', -150)
    await vi.runAllTimersAsync()

    expect(wrapper.emitted('swipe')).toEqual([['right']])
    expect(wrapper.emitted('gone')).toHaveLength(1)
  })

  it.each(['ArrowRight', 'ArrowLeft'])(
    'con movimiento reducido, %s decide y sale de inmediato',
    async (key) => {
      stubReducedMotion(true)
      const wrapper = mountCard()

      await wrapper.trigger('keydown', { key })

      expect(wrapper.emitted('swipe')).toHaveLength(1)
      expect(wrapper.emitted('gone')).toHaveLength(1)
      expect(transform(wrapper)).toBe('translateX(0px)')
    },
  )
})
