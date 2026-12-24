import { describe, expect, it } from 'vitest'
import { detectMime } from '../../src/storage/fileRules'

describe('detectMime', () => {
  it.each([
    ['un PDF', '255044462d312e340a2520637265', 'application/pdf'],
    ['un JPEG con JFIF', 'ffd8ffe000104a46494600010100', 'image/jpeg'],
    ['un JPEG de cámara, con Exif', 'ffd8ffe100224578696600004d4d', 'image/jpeg'],
    ['un PNG', '89504e470d0a1a0a0000000d49484452', 'image/png'],
    ['un WebP', '524946463a0000005745425056503820', 'image/webp'],
  ])('reconoce %s', (_name, hex, mime) => {
    expect(detectMime(Buffer.from(hex, 'hex'))).toBe(mime)
  })

  it.each([
    ['un archivo vacío', Buffer.alloc(0)],
    ['un GIF', Buffer.from('474946383761040004008100', 'hex')],
    ['un WAV, que también parte con RIFF', Buffer.from('524946462c00000057415645', 'hex')],
    ['un SVG', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')],
    ['un HTML con la firma de PDF más adelante', Buffer.from('<html>%PDF-1.4')],
  ])('no reconoce %s', (_name, buffer) => {
    expect(detectMime(buffer)).toBeNull()
  })
})
