export interface StorageProvider {
  put(key: string, data: Buffer, mime: string): Promise<void>
  getStream(key: string): Promise<NodeJS.ReadableStream>
  delete(key: string): Promise<void>
}
