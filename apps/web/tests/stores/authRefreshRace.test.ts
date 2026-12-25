import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apiFetch } from '../../src/api/client'
import { useAuthStore } from '../../src/stores/auth'
import { deferred } from '../deferred'

// Store and client together: each one shares its running refresh, so both must drop the old one.

const { push } = vi.hoisted(() => ({ push: vi.fn() }))
vi.mock('../../src/router', () => ({
  router: { push, currentRoute: { value: { path: '/candidato', fullPath: '/candidato' } } },
}))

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
  fetchMock.mockReset()
  push.mockReset()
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

it.each(['antes', 'después'])(
  'no repite con la cuenta nueva una petición de la sesión anterior (401 %s del ingreso)',
  async (moment) => {
    const oldAnswer = deferred<Response>()
    const oldRefresh = deferred<Response>()
    const sentTokens: (string | null)[] = []
    fetchMock.mockImplementation(async (url, init) => {
      const path = String(url)
      if (path.endsWith('/auth/login')) return json(200, { accessToken: 'new-1', user })
      if (path.endsWith('/auth/refresh')) return oldRefresh.promise
      sentTokens.push(new Headers(init?.headers).get('Authorization'))
      return sentTokens.length === 1 ? oldAnswer.promise : json(200, { ok: true })
    })
    const store = useAuthStore()
    store.accessToken = 'old'

    const oldRequest = apiFetch('/things', { method: 'POST' }).then(
      () => 'enviada',
      () => 'rechazada',
    )
    if (moment === 'antes') {
      oldAnswer.resolve(json(401, {}))
      await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    }
    await store.login({ email: 'ana@example.com', password: 'secreta123' })
    oldAnswer.resolve(json(401, {}))
    oldRefresh.resolve(json(401, {}))

    await expect(oldRequest).resolves.toBe('rechazada')
    expect(sentTokens).toEqual(['Bearer old'])
    expect(store.accessToken).toBe('new-1')
  },
)

it('si otra pestaña cambió de cuenta, cierra esta sesión y no repite la petición', async () => {
  const other = { ...user, id: 'b0a7c0de-1f0e-4c1b-8a51-2f5d3c9e7a10', email: 'eva@example.com' }
  const sentTokens: (string | null)[] = []
  fetchMock.mockImplementation(async (url, init) => {
    const path = String(url)
    if (path.endsWith('/auth/login')) return json(200, { accessToken: 'ana-1', user })
    if (path.endsWith('/auth/refresh')) return json(200, { accessToken: 'eva-1', user: other })
    sentTokens.push(new Headers(init?.headers).get('Authorization'))
    return sentTokens.length === 1 ? json(401, {}) : json(200, { ok: true })
  })
  const store = useAuthStore()
  await store.login({ email: 'ana@example.com', password: 'secreta123' })

  await expect(apiFetch('/things', { method: 'POST' })).rejects.toMatchObject({ status: 401 })

  expect(sentTokens).toEqual(['Bearer ana-1'])
  expect(store.isAuthenticated).toBe(false)
  await vi.waitFor(() => expect(push).toHaveBeenCalledOnce())
})

it('cuando la sesión se vence, sus peticiones pendientes no se repiten con otra cuenta', async () => {
  const late = deferred<Response>()
  const refreshAnswers = [json(401, {}), json(200, { accessToken: 'eva-1', user })]
  const lateTokens: (string | null)[] = []
  fetchMock.mockImplementation(async (url, init) => {
    const path = String(url)
    if (path.endsWith('/auth/login')) return json(200, { accessToken: 'ana-1', user })
    if (path.endsWith('/auth/refresh')) return refreshAnswers.shift() ?? json(500, {})
    if (!path.endsWith('/late')) return json(401, {})
    lateTokens.push(new Headers(init?.headers).get('Authorization'))
    return lateTokens.length === 1 ? late.promise : json(200, { ok: true })
  })
  const store = useAuthStore()
  await store.login({ email: 'ana@example.com', password: 'secreta123' })

  const lateRequest = apiFetch('/late', { method: 'POST' }).then(
    () => 'enviada',
    () => 'rechazada',
  )
  await expect(apiFetch('/first')).rejects.toMatchObject({ status: 401 })
  late.resolve(json(401, {}))

  await expect(lateRequest).resolves.toBe('rechazada')
  expect(lateTokens).toEqual(['Bearer ana-1'])
})
