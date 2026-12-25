import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apiFetch } from '../../src/api/client'
import { useAuthStore } from '../../src/stores/auth'
import { deferred } from '../deferred'

// Store and client together: each one shares its running refresh, so both must drop the old one.

const user = {
  id: '7c1e1d6e-6f2b-4f53-9d3c-3f0f8f6f4a11',
  email: 'ana@example.com',
  role: 'CANDIDATE',
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status })
}

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  setActivePinia(createPinia())
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it('un 401 de la sesión nueva pide su propio refresh aunque el anterior siga en curso', async () => {
  const oldRefresh = deferred<Response>()
  const refreshAnswers = [
    oldRefresh.promise,
    Promise.resolve(json(200, { accessToken: 'new-2', user })),
  ]
  fetchMock.mockImplementation(async (url, init) => {
    const path = String(url)
    if (path.endsWith('/auth/login')) return json(200, { accessToken: 'new-1', user })
    if (path.endsWith('/auth/refresh')) return refreshAnswers.shift() ?? json(500, {})
    const authorization = new Headers(init?.headers).get('Authorization')
    return authorization === 'Bearer new-2' ? json(200, { ok: true }) : json(401, {})
  })
  const store = useAuthStore()
  store.accessToken = 'old'

  const oldRequest = apiFetch('/things').catch(() => 'rechazada')
  await vi.waitFor(() => expect(refreshAnswers).toHaveLength(1))
  await store.login({ email: 'ana@example.com', password: 'secreta123' })

  await expect(apiFetch('/things')).resolves.toEqual({ ok: true })

  oldRefresh.resolve(json(401, {}))
  await oldRequest
  expect(store.accessToken).toBe('new-2')
})
