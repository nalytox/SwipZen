import { flushPromises, type DOMWrapper } from '@vue/test-utils'

// useUpload sends with XMLHttpRequest: this one leaves each request open until the test answers it.
export class FakeXhr {
  static sent: FakeXhr[] = []

  static get last(): FakeXhr {
    const xhr = FakeXhr.sent.at(-1)
    if (!xhr) throw new Error('No se subió nada')
    return xhr
  }

  path = ''
  file: FormDataEntryValue | null = null
  status = 0
  responseText = ''
  withCredentials = false
  upload: { onprogress: ((event: ProgressEvent) => void) | null } = { onprogress: null }
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  onabort: (() => void) | null = null

  open(_method: string, url: string): void {
    this.path = new URL(url).pathname.replace('/api/v1', '')
  }

  setRequestHeader(): void {}

  send(body: FormData): void {
    this.file = body.get('file')
    FakeXhr.sent.push(this)
  }

  async progress(loaded: number, total: number): Promise<void> {
    this.upload.onprogress?.(
      new ProgressEvent('progress', { lengthComputable: true, loaded, total }),
    )
    await flushPromises()
  }

  async respond(status: number, body: unknown): Promise<void> {
    this.status = status
    this.responseText = JSON.stringify(body)
    this.onload?.()
    await flushPromises()
  }

  async fail(): Promise<void> {
    this.onerror?.()
    await flushPromises()
  }
}

export function fakeFile(name: string, type: string, megabytes = 0.1): File {
  const file = new File(['x'], name, { type })
  Object.defineProperty(file, 'size', { value: megabytes * 1024 * 1024 })
  return file
}

export function filePicker(main: Pick<DOMWrapper<Element>, 'findAll'>, label: string) {
  const input = main
    .findAll('label')
    .find((item) => item.text() === label)
    ?.find<HTMLInputElement>('input[type="file"]')
  if (!input?.exists()) throw new Error(`No se puede elegir un archivo en «${label}»`)
  return input
}

// As a browser does: choosing the file the input already has does not fire `change`.
export async function chooseFile(input: DOMWrapper<HTMLInputElement>, file: File): Promise<void> {
  const { element } = input
  const path = `C:\\fakepath\\${file.name}`
  if (element.value === path) return
  let value = path
  Object.defineProperty(element, 'files', { configurable: true, value: [file] })
  Object.defineProperty(element, 'value', {
    configurable: true,
    get: () => value,
    set: (next: string) => (value = next),
  })
  await input.trigger('change')
  await flushPromises()
}
