import { ref, type Ref } from 'vue'
import type { ZodType } from 'zod'
import { ApiErrorSchema, ERROR_MESSAGES } from '@swipzen/shared/common'
import {
  ApiRequestError,
  apiUrl,
  currentSession,
  getAuthToken,
  recoverFromUnauthorized,
} from '../api/client'

const FILE_TOO_LARGE_MESSAGE =
  'El archivo es demasiado grande. El máximo es 5 MB para el CV y 3 MB para las imágenes.'
const UNSUPPORTED_FILE_TYPE_MESSAGE =
  'Ese tipo de archivo no está permitido. Sube un PDF para el CV o una imagen JPG, PNG o WebP.'
const NETWORK_ERROR_MESSAGE = 'No pudimos conectar con el servidor.'

export interface UploadOptions<T> {
  field?: string
  schema?: ZodType<T>
}

export interface UseUpload {
  progress: Ref<number>
  uploading: Ref<boolean>
  error: Ref<string | null>
  upload<T>(path: string, file: File, options?: UploadOptions<T>): Promise<T>
}

interface RawResponse {
  status: number
  text: string
}

export function useUpload(): UseUpload {
  const progress = ref(0)
  const uploading = ref(false)
  const error = ref<string | null>(null)

  function send(path: string, file: File, field: string): Promise<RawResponse> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', apiUrl(path))
      xhr.withCredentials = true
      xhr.setRequestHeader('Accept', 'application/json')
      const token = getAuthToken()
      if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          progress.value = Math.round((event.loaded / event.total) * 100)
        }
      }
      xhr.onload = () => resolve({ status: xhr.status, text: xhr.responseText })
      xhr.onerror = () => reject(new ApiRequestError(0, 'INTERNAL', NETWORK_ERROR_MESSAGE))
      xhr.onabort = () => reject(new ApiRequestError(0, 'INTERNAL', NETWORK_ERROR_MESSAGE))

      const body = new FormData()
      body.append(field, file)
      xhr.send(body)
    })
  }

  async function upload<T>(path: string, file: File, options: UploadOptions<T> = {}): Promise<T> {
    const field = options.field ?? 'file'
    progress.value = 0
    uploading.value = true
    error.value = null

    try {
      const session = currentSession()
      let response = await send(path, file, field)
      // Same rule as apiFetch: /auth/* 401s mean bad credentials, so refreshing there would loop.
      if (response.status === 401 && !path.startsWith('/auth/')) {
        if (await recoverFromUnauthorized(session)) {
          progress.value = 0
          response = await send(path, file, field)
        }
      }
      const data = parseResponse(response, options.schema)
      progress.value = 100
      return data
    } catch (caught) {
      const apiError =
        caught instanceof ApiRequestError
          ? caught
          : new ApiRequestError(0, 'INTERNAL', ERROR_MESSAGES.INTERNAL)
      error.value = apiError.message
      throw apiError
    } finally {
      uploading.value = false
    }
  }

  return { progress, uploading, error, upload }
}

function parseResponse<T>(response: RawResponse, schema?: ZodType<T>): T {
  if (response.status < 200 || response.status >= 300) throw toApiError(response)

  const data = response.text ? safeJson(response.text) : undefined
  if (!schema) return data as T

  const parsed = schema.safeParse(data)
  if (!parsed.success) {
    throw new ApiRequestError(
      response.status,
      'INTERNAL',
      ERROR_MESSAGES.INTERNAL,
      parsed.error.issues,
    )
  }
  return parsed.data
}

function toApiError({ status, text }: RawResponse): ApiRequestError {
  // Body-size and type rejections can come from a proxy without a C-02 body, so map by status.
  if (status === 413) return new ApiRequestError(status, 'FILE_TOO_LARGE', FILE_TOO_LARGE_MESSAGE)
  if (status === 415) {
    return new ApiRequestError(status, 'UNSUPPORTED_FILE_TYPE', UNSUPPORTED_FILE_TYPE_MESSAGE)
  }

  const parsed = ApiErrorSchema.safeParse(safeJson(text))
  if (!parsed.success) return new ApiRequestError(status, 'INTERNAL', ERROR_MESSAGES.INTERNAL)
  const { code, message, details } = parsed.data.error
  return new ApiRequestError(status, code, message, details)
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
