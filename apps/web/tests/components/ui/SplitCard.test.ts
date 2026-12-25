import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent } from 'vue'
import AppButton from '../../../src/components/ui/AppButton.vue'
import SplitCard from '../../../src/components/ui/SplitCard.vue'

const Card = defineComponent({
  components: { AppButton, SplitCard },
  template: `
    <SplitCard as="article">
      <h2>Le interesas a Mercado Quilla</h2>
      <template #actions>
        <AppButton variant="secondary">Declinar</AppButton>
        <AppButton>Confirmar</AppButton>
      </template>
    </SplitCard>`,
})

const halvesOf = ({ element }: { element: Element }) => Array.from(element.children)
const classesOf = (half: Element | undefined) => Array.from(half!.classList)

describe('SplitCard', () => {
  it('lo que dicen va arriba y lo que haces, abajo', () => {
    const wrapper = mount(Card)

    expect(wrapper.element.tagName).toBe('ARTICLE')
    expect(halvesOf(wrapper).map((half) => half.textContent)).toEqual([
      'Le interesas a Mercado Quilla',
      'DeclinarConfirmar',
    ])
  })

  it('con botones la mitad de arriba es redonda solo por arriba', () => {
    const [top] = halvesOf(mount(Card))

    expect(classesOf(top)).toContain('rounded-t-block')
    expect(classesOf(top)).not.toContain('rounded-block')
  })

  it('sin botones queda un solo bloque, redondo entero', () => {
    const halves = halvesOf(mount(SplitCard, { slots: { default: 'Hola' } }))

    expect(halves).toHaveLength(1)
    expect(classesOf(halves[0])).toContain('rounded-block')
  })

  it('los botones de adentro dejan su forma suelta y toman la del bloque', () => {
    const row = mount(Card).get('button').element.parentElement!

    expect(classesOf(row)).toEqual(
      expect.arrayContaining([
        '*:rounded-none',
        '*:first:rounded-bl-block',
        '*:last:rounded-br-block',
      ]),
    )
  })

  it.each([
    [undefined, 'bg-lilac'],
    ['lilac', 'bg-lilac'],
    ['soft', 'bg-lilac-50'],
  ] as const)('con tono %s el fondo es %s', (tone, background) => {
    const [top] = halvesOf(mount(SplitCard, { props: { tone } }))

    expect(classesOf(top).filter((name) => name.startsWith('bg-'))).toEqual([background])
  })

  it('con tono fields no pone fondo ni aire: los traen los campos', () => {
    const [top] = halvesOf(mount(SplitCard, { props: { tone: 'fields' } }))

    expect(classesOf(top).filter((name) => /^(bg|p[xytrbl]?)-/.test(name))).toEqual([])
  })

  it('el primer campo abre el bloque, y el último lo cierra si no hay botones', () => {
    const top = (slots: Record<string, string>) =>
      classesOf(halvesOf(mount(SplitCard, { props: { tone: 'fields' }, slots }))[0])

    const alone = top({ default: '<p />' })
    expect(alone).toContain('*:first:rounded-t-block')
    expect(alone).toContain('*:last:rounded-b-block')

    const withButtons = top({ default: '<p />', actions: '<button />' })
    expect(withButtons).toContain('*:first:rounded-t-block')
    expect(withButtons).not.toContain('*:last:rounded-b-block')
  })
})
