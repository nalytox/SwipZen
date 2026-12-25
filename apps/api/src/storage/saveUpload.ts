import { randomUUID } from 'node:crypto'
import type { FileKind } from '@swipzen/shared/common'
import type { File } from '../generated/prisma/client'
import { prisma } from '../lib/prisma'
import { cleanFileName } from './cleanFileName'
import type { StorageProvider } from './StorageProvider'

type Upload = {
  ownerUserId: string
  kind: FileKind
  buffer: Buffer
  mime: string
  originalName: string
}

export function createSaveUpload(storage: StorageProvider) {
  return async ({ ownerUserId, kind, buffer, mime, originalName }: Upload): Promise<File> => {
    const storageKey = randomUUID()
    try {
      await storage.put(storageKey, buffer, mime)
      return await prisma.file.create({
        data: {
          ownerUserId,
          kind,
          storageKey,
          mime,
          size: buffer.length,
          originalName: cleanFileName(originalName, mime),
        },
      })
    } catch (err) {
      // Una escritura que falla a mitad también deja un archivo.
      await storage.delete(storageKey)
      throw err
    }
  }
}
