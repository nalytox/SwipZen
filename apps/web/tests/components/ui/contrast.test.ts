import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import AppBadge from '../../../src/components/ui/AppBadge.vue'
import AppButton from '../../../src/components/ui/AppButton.vue'

// Read from disk: Vitest replaces CSS imports, even ?raw, with an empty string.
const css = readFileSync(resolve(import.meta.dirname, '../../../src/styles/main.css'), 'utf8')

type Rgb = [number, number, number]

const WHITE: Rgb = [255, 255, 255]

function token(name: string): Rgb {
  if (name === 'white') return WHITE
  const hex = new RegExp(`--color-${name}: #([0-9a-f]{6});`).exec(css)?.[1]
  if (!hex) throw new Error(`No existe el color ${name} en main.css`)
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16)
  return [channel(0), channel(2), channel(4)]
}

// Resolves "line/60" over white, the lightest surface a badge sits on.
function background(utility: string): Rgb {
  const [name = '', alpha = '100'] = utility.split('/')
  const opacity = Number(alpha) / 100
  const [r, g, b] = token(name)
  const over = (value: number) => value * opacity + 255 * (1 - opacity)
  return [over(r), over(g), over(b)]
}

// WCAG 2.x relative luminance.
function luminance(color: Rgb): number {
  const linear = (value: number) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = color
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

function ratio(first: Rgb, second: Rgb): number {
  const a = luminance(first)
  const b = luminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function contrast(classes: string[], bgPrefix = 'bg-'): number {
  const utility = (prefix: string) =>
    classes.find((name) => name.startsWith(prefix))?.slice(prefix.length) ?? ''
  const text = classes.find((name) => /^text-(?!xs|sm)/.test(name))?.slice('text-'.length) ?? ''
  return ratio(token(text), background(utility(bgPrefix)))
}

// What mix-blend-multiply paints when one paper crosses another.
function layered(first: string, second: string): Rgb {
  const [a, b] = [token(first), token(second)]
  return [0, 1, 2].map((channel) => (a[channel]! * b[channel]!) / 255) as Rgb
}

describe('contraste mínimo de 4,5:1 (WCAG AA)', () => {
  it.each(['neutral', 'warning', 'accept', 'reject', 'brand'] as const)('insignia %s', (tone) => {
    const classes = mount(AppBadge, { props: { tone } }).classes()
    expect(contrast(classes)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(['bg-', 'hover:bg-', 'active:bg-'])('botón primario con %s', (prefix) => {
    expect(contrast(mount(AppButton).classes(), prefix)).toBeGreaterThanOrEqual(4.5)
  })

  it.each([
    ['ink', ['surface', 'surface-raised', 'brand-50', 'brand-200', 'brand-300', 'match']],
    ['ink-muted', ['surface', 'surface-raised', 'brand-50']],
    ['brand-700', ['surface', 'surface-raised', 'accept-soft']],
    ['reject', ['surface-raised', 'reject-soft']],
    ['white', ['brand-700', 'brand-800', 'ink', 'reject']],
  ])('texto %s sobre %j', (text, backgrounds) => {
    for (const name of backgrounds) {
      expect(ratio(token(text), token(name)), name).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('texto del menú sobre la tira de la página actual, que son dos capas', () => {
    expect(ratio(token('ink'), layered('brand-200', 'brand-200'))).toBeGreaterThanOrEqual(4.5)
  })

  it('el borde de un campo se distingue de su fondo (3:1)', () => {
    expect(ratio(token('brand-400'), WHITE)).toBeGreaterThanOrEqual(3)
  })
})
