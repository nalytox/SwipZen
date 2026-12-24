import { env } from '../config/env'
import { LocalStorageProvider } from './LocalStorageProvider'
import { createSaveUpload } from './saveUpload'
import type { StorageProvider } from './StorageProvider'

export const storage: StorageProvider = new LocalStorageProvider(env.storageDir)
export const saveUpload = createSaveUpload(storage)
