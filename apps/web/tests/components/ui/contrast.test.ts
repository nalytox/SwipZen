import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// Read from disk: Vitest replaces CSS imports, even ?raw, with an empty string.
const css = readFileSync(resolve(import.meta.dirname, '../../../src/styles/main.css'), 'utf8')

type Rgb = [number, number, number]

function token(name: string): Rgb {
  const hex = new RegExp(`--color-${name}: #([0-9a-f]{6});`).exec(css)?.[1]
  if (!hex) throw new Error(`No existe el color ${name} en main.css`)
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16)
  return [channel(0), channel(2), channel(4)]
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

describe('contraste mínimo de 4,5:1 (WCAG AA)', () => {
  it.each([
    ['ink', ['lilac', 'lilac-50', 'lilac-100', 'white']],
    ['ink-muted', ['white', 'lilac-50']],
    ['white', ['ink', 'danger']],
    ['danger', ['lilac-50', 'white']],
  ])('texto %s sobre %j', (text, backgrounds) => {
    for (const name of backgrounds) {
      expect(ratio(token(text), token(name)), name).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('contraste mínimo de 3:1 (WCAG AA, lo que no es texto)', () => {
  it('la línea de un campo sobre su fondo', () => {
    expect(ratio(token('dim'), token('lilac-50'))).toBeGreaterThanOrEqual(3)
  })
})
