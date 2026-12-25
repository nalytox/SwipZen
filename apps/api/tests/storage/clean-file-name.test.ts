import { describe, expect, it } from 'vitest'
import { cleanFileName } from '../../src/storage/cleanFileName'

const PDF = 'application/pdf'

describe('cleanFileName', () => {
  it.each([
    [
      'conserva tildes, espacios y paréntesis',
      'Currículum Ñandú (2).pdf',
      'Currículum Ñandú (2).pdf',
    ],
    ['la extensión queda en minúsculas', 'CV.PDF', 'CV.pdf'],
    ['un salto de línea pasa a ser un espacio', 'CV\r\nAna.pdf', 'CV Ana.pdf'],
    ['quita el carácter nulo y los demás de control', 'C\u0000V\u0007.pdf', 'CV.pdf'],
    ['quita los invisibles', 'C\u200bV\ufeff.pdf', 'CV.pdf'],
    [
      'quita el que da vuelta el texto para disfrazar la extensión',
      'cv\u202efdp.exe',
      'cvfdp.exe.pdf',
    ],
    ['agrega la extensión del tipo real', 'cv.html', 'cv.html.pdf'],
    ['le pone nombre al que no tiene', '\u200b .pdf', 'archivo.pdf'],
    ['le pone nombre al vacío', '', 'archivo.pdf'],
  ])('%s', (_case, name, expected) => {
    expect(cleanFileName(name, PDF)).toBe(expected)
  })

  it.each([
    ['foto.JPG', 'image/jpeg', 'foto.jpg'],
    ['foto.jpeg', 'image/jpeg', 'foto.jpeg'],
    ['logo.png', 'image/png', 'logo.png'],
    ['logo.png', 'image/webp', 'logo.png.webp'],
  ])('%s de tipo %s queda %s', (name, mime, expected) => {
    expect(cleanFileName(name, mime)).toBe(expected)
  })

  it('corta un nombre larguísimo sin perder la extensión ni partir un emoji', () => {
    expect(cleanFileName(`${'a'.repeat(5000)}.pdf`, PDF)).toBe(`${'a'.repeat(120)}.pdf`)
    expect(cleanFileName(`${'😀'.repeat(200)}.pdf`, PDF)).toBe(`${'😀'.repeat(120)}.pdf`)
  })
})
