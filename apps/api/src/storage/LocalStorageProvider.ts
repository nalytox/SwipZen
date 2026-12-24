import { mkdir, open, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { z } from 'zod'
import { AppError } from '../lib/errors'
import type { StorageProvider } from './StorageProvider'

export class LocalStorageProvider implements StorageProvider {
  constructor(private readonly dir: string) {}

  // Una clave que no es uuid podría traer '../' y salir de dir.
  private pathOf(key: string): string {
    return path.join(this.dir, z.uuid().parse(key))
  }

  async put(key: string, data: Buffer): Promise<void> {
    const file = this.pathOf(key)
    await mkdir(this.dir, { recursive: true })
    await writeFile(file, data)
  }

  async getStream(key: string): Promise<NodeJS.ReadableStream> {
    try {
      const file = await open(this.pathOf(key))
      return file.createReadStream()
    } catch (err) {
      if (err instanceof Error && 'code' in err && err.code === 'ENOENT') {
        throw new AppError('NOT_FOUND')
      }
      throw err
    }
  }

  async delete(key: string): Promise<void> {
    await rm(this.pathOf(key), { force: true })
  }
}
