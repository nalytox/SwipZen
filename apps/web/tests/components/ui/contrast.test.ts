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

function contrast(classes: string[], bgPrefix = 'bg-'): number {
  const utility = (prefix: string) =>
    classes.find((name) => name.startsWith(prefix))?.slice(prefix.length) ?? ''
  const text = classes.find((name) => /^text-(?!xs|sm)/.test(name))?.slice('text-'.length) ?? ''
  const a = luminance(token(text))
  const b = luminance(background(utility(bgPrefix)))
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

describe('contraste mínimo de 4,5:1 (WCAG AA)', () => {
  it.each(['neutral', 'warning', 'accept', 'reject', 'brand'] as const)('insignia %s', (tone) => {
    const classes = mount(AppBadge, { props: { tone } }).classes()
    expect(contrast(classes)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(['bg-', 'hover:bg-', 'active:bg-'])('botón primario con %s', (prefix) => {
    expect(contrast(mount(AppButton).classes(), prefix)).toBeGreaterThanOrEqual(4.5)
  })
})
