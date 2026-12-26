import { ApiErrorSchema, ERROR_MESSAGES } from '@swipzen/shared/common'
import {
  ApiRequestError,
  currentSession,
  fileUrl,
  getAuthToken,
  recoverFromUnauthorized,
} from '../client'

const NETWORK_ERROR_MESSAGE = 'No pudimos conectar con el servidor.'

// A CV or a photo needs the Bearer token (C-06), which neither an <img> nor a link can send.
export async function fetchFile(fileId: string, signal?: AbortSignal): Promise<Blob> {
  const session = currentSession()
  let response = await send(fileId, signal)
  // Same rule as apiFetch: one refresh, and never again on the account that signed in meanwhile.
  if (response.status === 401 && (await recoverFromUnauthorized(session))) {
    response = await send(fileId, signal)
  }
  if (!response.ok) throw await toApiError(response)
  return orNetworkError(response.blob(), signal)
}

function send(fileId: string, signal?: AbortSignal): Promise<Response> {
  const token = getAuthToken()
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {}
  return orNetworkError(fetch(fileUrl(fileId), { headers, signal }), signal)
}

async function orNetworkError<T>(answer: Promise<T>, signal?: AbortSignal): Promise<T> {
  try {
    return await answer
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiRequestError(0, 'INTERNAL', NETWORK_ERROR_MESSAGE)
  }
}

async function toApiError(response: Response): Promise<ApiRequestError> {
  const parsed = ApiErrorSchema.safeParse(await response.json().catch(() => undefined))
  if (!parsed.success) {
    return new ApiRequestError(response.status, 'INTERNAL', ERROR_MESSAGES.INTERNAL)
  }
  const { code, message, details } = parsed.data.error
  return new ApiRequestError(response.status, code, message, details)
}
