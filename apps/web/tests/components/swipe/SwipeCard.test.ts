import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import SwipeCard from '../../../src/components/swipe/SwipeCard.vue'

function mountCard() {
  return mount(SwipeCard, {
    attachTo: document.body,
    props: { acceptLabel: 'Me interesa', rejectLabel: 'No me interesa' },
    slots: { default: '<p>Contenido</p>' },
  })
}

async function drag(wrapper: ReturnType<typeof mountCard>, deltaX: number) {
  const el = wrapper.element as HTMLElement
  el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, clientX: 0 }))
  el.dispatchEvent(
    new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX: deltaX }),
  )
  await wrapper.vm.$nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('SwipeCard', () => {
  it('es enfocable y muestra su contenido', () => {
    const wrapper = mountCard()

    expect(wrapper.attributes('tabindex')).toBe('0')
    expect(wrapper.text()).toContain('Contenido')
  })

  it('al arrastrar a la derecha se mueve sin girar y muestra la pista "Me interesa"', async () => {
    const wrapper = mountCard()

    await drag(wrapper, 80)

    expect(wrapper.attributes('style')).toContain('translateX(80px)')
    expect(wrapper.attributes('style')).not.toContain('rotate(')
    expect(wrapper.get('[data-hint="accept"]').attributes('style')).not.toContain('opacity: 0;')
    // How far the sheet has crossed the card: 80 of the 100 px that decide.
    expect(wrapper.get('[data-hint="accept"]').attributes('style')).toContain('--reach: 0.8')
    expect(wrapper.get('[data-hint="reject"]').attributes('style')).toContain('opacity: 0;')
  })

  it('al arrastrar a la izquierda muestra la pista "No me interesa"', async () => {
    const wrapper = mountCard()

    await drag(wrapper, -80)

    expect(wrapper.get('[data-hint="reject"]').text()).toBe('No me interesa')
    expect(wrapper.get('[data-hint="reject"]').attributes('style')).not.toContain('opacity: 0;')
    expect(wrapper.get('[data-hint="reject"]').attributes('style')).toContain('--reach: 0.8')
    expect(wrapper.get('[data-hint="accept"]').attributes('style')).toContain('opacity: 0;')
  })
})
