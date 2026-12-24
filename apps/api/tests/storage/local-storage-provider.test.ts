import { randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { buffer } from 'node:stream/consumers'
import { describe, expect, it } from 'vitest'
import { env } from '../../src/config/env'
import { LocalStorageProvider } from '../../src/storage/LocalStorageProvider'
import type { StorageProvider } from '../../src/storage/StorageProvider'
import { sampleFile } from '../helpers/factories'

const dir = path.join(env.storageDir, 'sub', 'archivos')
const provider: StorageProvider = new LocalStorageProvider(dir)

describe('LocalStorageProvider', () => {
  it('crea la carpeta si falta y devuelve lo mismo que guardó', async () => {
    const key = randomUUID()
    const data = sampleFile('png')
    await provider.put(key, data, 'image/png')
    expect(await buffer(await provider.getStream(key))).toEqual(data)
  })

  it('un archivo borrado ya no se puede leer', async () => {
    const key = randomUUID()
    await provider.put(key, sampleFile('png'), 'image/png')
    await provider.delete(key)
    await expect(provider.getStream(key)).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  it('borrar una clave que no existe no falla', async () => {
    await expect(provider.delete(randomUUID())).resolves.toBeUndefined()
  })

  it('con ../../etc/passwd como clave no lee, escribe ni borra fuera de su carpeta', async () => {
    const outside = path.join(env.storageDir, 'etc', 'passwd')
    await mkdir(path.dirname(outside))
    await writeFile(outside, 'intacto')
    const key = '../../etc/passwd'

    await expect(provider.getStream(key)).rejects.toThrow()
    await expect(provider.put(key, sampleFile('png'), 'image/png')).rejects.toThrow()
    await expect(provider.delete(key)).rejects.toThrow()
    expect(await readFile(outside, 'utf8')).toBe('intacto')
  })
})
