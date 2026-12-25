import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppButton from '../../../src/components/ui/AppButton.vue'
import AppInput from '../../../src/components/ui/AppInput.vue'
import AppSelect from '../../../src/components/ui/AppSelect.vue'
import AppTextarea from '../../../src/components/ui/AppTextarea.vue'
import ChoiceGroup from '../../../src/components/ui/ChoiceGroup.vue'

// Read from disk: Vitest replaces CSS imports, even ?raw, with an empty string.
const css = readFileSync(resolve(import.meta.dirname, '../../../src/styles/main.css'), 'utf8')

type Rgb = [number, number, number]

const SHEETS = ['lilac', 'lilac-50', 'lilac-100', 'white']
// Over lilac, muted and red texts would be too close to the background.
const LIGHT_SHEETS = ['white', 'lilac-50']

// Resolves "ink/90" over white, the lightest that a translucent button can get.
function color(utility: string): Rgb {
  const [name = '', alpha = '100'] = utility.split('/')
  const hex = new RegExp(`--color-${name}: #([0-9a-f]{6});`).exec(css)?.[1]
  if (!hex) throw new Error(`No existe el color ${name} en main.css`)
  const opacity = Number(alpha) / 100
  const channel = (start: number) =>
    parseInt(hex.slice(start, start + 2), 16) * opacity + 255 * (1 - opacity)
  return [channel(0), channel(2), channel(4)]
}

// WCAG 2.x relative luminance.
function luminance(rgb: Rgb): number {
  const linear = (value: number) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = rgb
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function ratio(first: string, second: string): number {
  const a = luminance(color(first))
  const b = luminance(color(second))
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

// A state like "hover:" keeps the colors at rest that it does not change.
function find(classes: string[], kind: 'text-' | 'bg-' | 'border-', state = ''): string {
  const inState = (prefix: string) =>
    classes
      .find(
        (name) =>
          name.startsWith(prefix) &&
          css.includes(`--color-${name.slice(prefix.length).split('/')[0]}:`),
      )
      ?.slice(prefix.length)
  const found = inState(`${state}${kind}`) ?? inState(kind)
  if (!found) throw new Error(`Sin color ${state}${kind} en: ${classes.join(' ')}`)
  return found
}

describe('contraste mínimo de 4,5:1 (WCAG AA)', () => {
  it.each([
    ['ink', SHEETS],
    ['ink-muted', LIGHT_SHEETS],
    ['white', ['ink', 'danger']],
    ['danger', LIGHT_SHEETS],
  ])('texto %s sobre %j', (text, backgrounds) => {
    for (const background of backgrounds) {
      expect(ratio(text, background), background).toBeGreaterThanOrEqual(4.5)
    }
  })

  describe.each(['primary', 'secondary', 'danger'] as const)('botón %s', (variant) => {
    it.each([
      ['en reposo', {}, ''],
      ['con el puntero encima', {}, 'hover:'],
      ['apretado', {}, 'active:'],
      ['cargando', { loading: true }, ''],
      ['deshabilitado', { disabled: true }, ''],
    ])('%s', (_name, props, state) => {
      const classes = mount(AppButton, { props: { variant, ...props } }).classes()

      expect(
        ratio(find(classes, 'text-', state), find(classes, 'bg-', state)),
      ).toBeGreaterThanOrEqual(4.5)
    })
  })

  // It has no background of its own, so it is measured over the ones it can be on.
  it.each([
    ['en reposo', {}, SHEETS],
    ['cargando', { loading: true }, SHEETS],
    ['deshabilitado', { disabled: true }, LIGHT_SHEETS],
  ])('botón ghost %s', (_name, props, backgrounds) => {
    const classes = mount(AppButton, { props: { variant: 'ghost', ...props } }).classes()

    for (const background of backgrounds) {
      expect(ratio(find(classes, 'text-'), background), background).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each([
    ['sin elegir', ''],
    ['con el puntero encima', 'hover:'],
    ['elegida', 'has-checked:'],
  ])('opción %s', (_name, state) => {
    const wrapper = mount(ChoiceGroup, {
      props: { legend: 'Pregunta', options: [{ value: 'yes', label: 'Sí' }] },
    })
    // The text of an option inherits the ink of the page.
    const classes = ['text-ink', ...wrapper.get('label').classes()]

    expect(
      ratio(find(classes, 'text-', state), find(classes, 'bg-', state)),
    ).toBeGreaterThanOrEqual(4.5)
  })
})

describe('contraste mínimo de 3:1 (WCAG AA, lo que no es texto)', () => {
  describe.each([
    ['AppInput', AppInput],
    ['AppSelect', AppSelect],
    ['AppTextarea', AppTextarea],
  ])('%s', (_name, field) => {
    it.each([
      ['en reposo', undefined],
      ['con error', 'Escribe tu ciudad.'],
    ])('la línea de abajo se distingue de su fondo, %s', (_state, error) => {
      const classes = mount(field, { props: { label: 'Ciudad', options: [], error } }).classes()

      expect(ratio(find(classes, 'border-'), find(classes, 'bg-'))).toBeGreaterThanOrEqual(3)
    })
  })
})
