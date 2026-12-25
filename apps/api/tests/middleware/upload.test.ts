import { FILE_KINDS, type FileKind } from '@swipzen/shared/common'
import request, { type Test } from 'supertest'
import { describe, expect, it } from 'vitest'
import { upload } from '../../src/middleware/upload'
import { miniApp } from '../helpers/app'
import { sampleFile } from '../helpers/factories'

const MB = 1024 * 1024

const app = miniApp((app) => {
  for (const kind of FILE_KINDS) {
    app.post(`/${kind}`, ...upload(kind), (req, res) => {
      const { originalname, mimetype, size } = req.file!
      res.json({ originalname, mimetype, size })
    })
  }
})

function send(kind: FileKind, buffer: Buffer, filename: string): Test {
  return request(app).post(`/${kind}`).attach('file', buffer, filename)
}

describe('upload de CV', () => {
  it('un PDF de 5 MB exactos pasa', async () => {
    const res = await send('CV', sampleFile('pdf', 5 * MB), 'cv.pdf')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      originalname: 'cv.pdf',
      mimetype: 'application/pdf',
      size: 5 * MB,
    })
  })

  it('con un byte más da 413', async () => {
    const res = await send('CV', sampleFile('pdf', 5 * MB + 1), 'cv.pdf')
    expect(res.status).toBe(413)
    expect(res.body).toEqual({ error: { code: 'FILE_TOO_LARGE', message: expect.any(String) } })
  })

  it.each(['jpeg', 'png', 'webp'] as const)('un %s llamado cv.pdf da 415', async (type) => {
    const res = await send('CV', sampleFile(type), 'cv.pdf')
    expect(res.status).toBe(415)
    expect(res.body).toEqual({
      error: { code: 'UNSUPPORTED_FILE_TYPE', message: expect.any(String) },
    })
  })
})

describe.each<FileKind>(['PHOTO', 'LOGO', 'COMPANY_IMAGE', 'JOB_IMAGE'])('upload de %s', (kind) => {
  it.each([
    ['jpeg', 'image/jpeg'],
    ['png', 'image/png'],
    ['webp', 'image/webp'],
  ] as const)('un %s pasa y queda con su tipo real, no el declarado', async (type, mimetype) => {
    const res = await send(kind, sampleFile(type), 'imagen.txt')
    expect(res.status).toBe(200)
    expect(res.body.mimetype).toBe(mimetype)
  })

  it('una imagen de 3 MB exactos pasa', async () => {
    const res = await send(kind, sampleFile('png', 3 * MB), 'imagen.png')
    expect(res.status).toBe(200)
  })

  it('con un byte más da 413', async () => {
    const res = await send(kind, sampleFile('png', 3 * MB + 1), 'imagen.png')
    expect(res.status).toBe(413)
    expect(res.body.error.code).toBe('FILE_TOO_LARGE')
  })

  it('un PDF llamado imagen.png da 415', async () => {
    const res = await send(kind, sampleFile('pdf'), 'imagen.png')
    expect(res.status).toBe(415)
    expect(res.body.error.code).toBe('UNSUPPORTED_FILE_TYPE')
  })
})

describe('upload', () => {
  const pdf = sampleFile('pdf')

  it('conserva las tildes y la ñ del nombre', async () => {
    const res = await send('CV', pdf, 'Currículum Ñandú.pdf')
    expect(res.body.originalname).toBe('Currículum Ñandú.pdf')
  })

  it.each<[string, (test: Test) => Test]>([
    ['sin cuerpo', (test) => test],
    ['con el archivo en otro campo', (test) => test.attach('cv', pdf, 'cv.pdf')],
    ['con dos archivos', (test) => test.attach('file', pdf, 'a.pdf').attach('file', pdf, 'b.pdf')],
    ['con un campo de texto', (test) => test.attach('file', pdf, 'cv.pdf').field('nota', 'hola')],
    ['con un multipart sin boundary', (test) => test.type('multipart/form-data').send('hola')],
    [
      'con un multipart cortado',
      (test) => test.type('multipart/form-data; boundary=x').send('--x'),
    ],
  ])('%s da 400', async (_case, fill) => {
    const res = await fill(request(app).post('/CV'))
    expect(res.status).toBe(400)
    expect(res.body).toEqual({ error: { code: 'VALIDATION_ERROR', message: expect.any(String) } })
  })
})
