import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, useTemplateRef } from 'vue'
import { useSwipe, type SwipeDirection } from '../../src/composables/useSwipe'

function mountSwipe(threshold?: number) {
  const onSwipe = vi.fn<(dir: SwipeDirection) => void>()
  let api: ReturnType<typeof useSwipe> | undefined

  const Harness = defineComponent({
    setup() {
      const target = useTemplateRef<HTMLElement>('target')
      api = useSwipe(target, { threshold, onSwipe })
      return () => h('div', { ref: 'target', tabindex: 0 }, [h('a', { href: '#detalle' }, 'Ver')])
    },
  })

  const wrapper = mount(Harness, { attachTo: document.body })
  if (!api) throw new Error('useSwipe no se inicializó')
  return { wrapper, el: wrapper.element as HTMLElement, onSwipe, swipe: api }
}

function pointer(el: HTMLElement, type: string, clientX: number, clientY = 0) {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX, clientY }))
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('useSwipe', () => {
  it('un arrastre de 150 px a la derecha llama onSwipe("right")', async () => {
    const { el, onSwipe, swipe } = mountSwipe()
    await nextTick()

    pointer(el, 'pointerdown', 10)
    pointer(el, 'pointermove', 160)
    expect(swipe.isDragging.value).toBe(true)
    expect(swipe.offsetX.value).toBe(150)
    pointer(el, 'pointerup', 160)

    expect(onSwipe).toHaveBeenCalledExactlyOnceWith('right')
    expect(swipe.isDragging.value).toBe(false)
  })

  it('un arrastre de 60 px no llama y deja offsetX en 0', async () => {
    const { el, onSwipe, swipe } = mountSwipe()
    await nextTick()

    pointer(el, 'pointerdown', 100)
    pointer(el, 'pointermove', 40)
    expect(swipe.offsetX.value).toBe(-60)
    pointer(el, 'pointerup', 40)

    expect(onSwipe).not.toHaveBeenCalled()
    expect(swipe.offsetX.value).toBe(0)
  })

  it('pointercancel a mitad de camino no llama y vuelve a 0', async () => {
    const { el, onSwipe, swipe } = mountSwipe()
    await nextTick()

    pointer(el, 'pointerdown', 0)
    pointer(el, 'pointermove', 140)
    pointer(el, 'pointercancel', 140)
    pointer(el, 'pointerup', 140)

    expect(onSwipe).not.toHaveBeenCalled()
    expect(swipe.offsetX.value).toBe(0)
    expect(swipe.isDragging.value).toBe(false)
  })

  it('solo cuenta el eje horizontal', async () => {
    const { el, onSwipe, swipe } = mountSwipe()
    await nextTick()

    pointer(el, 'pointerdown', 0, 0)
    pointer(el, 'pointermove', 20, 300)
    expect(swipe.offsetX.value).toBe(20)
    pointer(el, 'pointerup', 20, 300)

    expect(onSwipe).not.toHaveBeenCalled()
  })

  it('respeta un umbral propio', async () => {
    const { el, onSwipe } = mountSwipe(40)
    await nextTick()

    pointer(el, 'pointerdown', 100)
    pointer(el, 'pointermove', 55)
    pointer(el, 'pointerup', 55)

    expect(onSwipe).toHaveBeenCalledExactlyOnceWith('left')
  })

  it('captura el puntero y deja el scroll vertical al navegador', async () => {
    const { el } = mountSwipe()
    await nextTick()
    const capture = vi.spyOn(el, 'setPointerCapture').mockImplementation(() => {})

    pointer(el, 'pointerdown', 0)

    expect(capture).toHaveBeenCalledWith(1)
    expect(el.style.touchAction).toBe('pan-y')
  })

  it('sigue arrastrando si el navegador rechaza la captura del puntero', async () => {
    const { el, onSwipe } = mountSwipe()
    await nextTick()
    vi.spyOn(el, 'setPointerCapture').mockImplementation(() => {
      throw new DOMException('No active pointer', 'NotFoundError')
    })

    pointer(el, 'pointerdown', 0)
    pointer(el, 'pointermove', 150)
    pointer(el, 'pointerup', 150)

    expect(onSwipe).toHaveBeenCalledExactlyOnceWith('right')
  })

  it('ArrowLeft con foco en el elemento llama onSwipe("left")', async () => {
    const { el, onSwipe } = mountSwipe()
    await nextTick()

    el.focus()
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))

    expect(onSwipe).toHaveBeenCalledExactlyOnceWith('left')
  })

  it('ArrowRight llama onSwipe("right") y otras teclas no hacen nada', async () => {
    const { el, onSwipe } = mountSwipe()
    await nextTick()

    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))

    expect(onSwipe).toHaveBeenCalledExactlyOnceWith('right')
  })

  it('las flechas sobre un hijo enfocable no hacen swipe', async () => {
    const { el, onSwipe } = mountSwipe()
    await nextTick()
    const link = el.querySelector('a')
    if (!link) throw new Error('falta el enlace')

    link.focus()
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    })
    link.dispatchEvent(event)

    expect(onSwipe).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('swipe(dir) llama onSwipe para los botones', () => {
    const { onSwipe, swipe } = mountSwipe()

    swipe.swipe('left')

    expect(onSwipe).toHaveBeenCalledExactlyOnceWith('left')
  })

  it('al desmontar quita los listeners', async () => {
    const { wrapper, el, onSwipe } = mountSwipe()
    await nextTick()

    wrapper.unmount()
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))

    expect(onSwipe).not.toHaveBeenCalled()
  })
})
