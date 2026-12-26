import { ERROR_MESSAGES } from '@swipzen/shared/common'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchFile } from '../../../src/api/candidate/files'
import { ApiRequestError, configureAuth, startNewSession } from '../../../src/api/client'

const ID = '9c8b7a6d-5e4f-4a3b-9c2d-1e0f9a8b7c6d'
const UNAUTHENTICATED = { error: { code: 'UNAUTHENTICATED', message: 'Debes iniciar sesión.' } }

const fetchMock = vi.fn<typeof fetch>()
const refresh = vi.fn<() => Promise<boolean>>()
const onAuthFailure = vi.fn()
let token: string | null

const sentTokens = () =>
  fetchMock.mock.calls.map(([, init]) => new Headers(init?.headers).get('Authorization'))

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubGlobal('fetch', fetchMock)
  token = 'token-1'
  configureAuth({ getToken: () => token, refresh, onAuthFailure })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchFile', () => {
  it('pide el archivo con la sesión y entrega su contenido', async () => {
    fetchMock.mockResolvedValue(new Response('%PDF-1.4'))

    const blob = await fetchFile(ID)

    expect(await blob.text()).toBe('%PDF-1.4')
    expect(fetchMock.mock.calls[0]![0]).toMatch(new RegExp(`/api/v1/files/${ID}$`))
    expect(sentTokens()).toEqual(['Bearer token-1'])
  })

  it('sin sesión no inventa la cabecera', async () => {
    token = null
    fetchMock.mockResolvedValue(new Response('x'))

    await fetchFile(ID)

    expect(sentTokens()).toEqual([null])
  })

  it('ante un 401 renueva la sesión una vez y repite con el token nuevo', async () => {
    refresh.mockImplementation(async () => {
      token = 'token-2'
      return true
    })
    fetchMock
      .mockResolvedValueOnce(Response.json(UNAUTHENTICATED, { status: 401 }))
      .mockResolvedValueOnce(new Response('listo'))

    expect(await (await fetchFile(ID)).text()).toBe('listo')
    expect(refresh).toHaveBeenCalledTimes(1)
    expect(sentTokens()).toEqual(['Bearer token-1', 'Bearer token-2'])
  })

  it('si el segundo intento también da 401, no insiste', async () => {
    refresh.mockResolvedValue(true)
    fetchMock.mockImplementation(async () => Response.json(UNAUTHENTICATED, { status: 401 }))

    await expect(fetchFile(ID)).rejects.toMatchObject({ status: 401, code: 'UNAUTHENTICATED' })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('si la sesión terminó, lo avisa y falla sin repetir', async () => {
    refresh.mockResolvedValue(false)
    fetchMock.mockResolvedValue(Response.json(UNAUTHENTICATED, { status: 401 }))

    await expect(fetchFile(ID)).rejects.toMatchObject({
      status: 401,
      message: 'Debes iniciar sesión.',
    })
    expect(onAuthFailure).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('no pide el archivo con la cuenta que entró mientras tanto', async () => {
    refresh.mockResolvedValue(true)
    fetchMock.mockImplementation(async () => {
      startNewSession()
      token = 'token-de-otra-cuenta'
      return Response.json(UNAUTHENTICATED, { status: 401 })
    })

    await expect(fetchFile(ID)).rejects.toMatchObject({ status: 401 })
    expect(sentTokens()).toEqual(['Bearer token-1'])
    expect(refresh).not.toHaveBeenCalled()
  })

  it('tampoco si la otra cuenta entra durante la renovación', async () => {
    refresh.mockImplementation(async () => {
      startNewSession()
      token = 'token-de-otra-cuenta'
      return true
    })
    fetchMock.mockResolvedValue(Response.json(UNAUTHENTICATED, { status: 401 }))

    await expect(fetchFile(ID)).rejects.toMatchObject({ status: 401 })
    expect(sentTokens()).toEqual(['Bearer token-1'])
  })

  it.each([
    [
      'con el mensaje de la API',
      Response.json({ error: { code: 'NOT_FOUND', message: 'No existe.' } }, { status: 404 }),
      { status: 404, code: 'NOT_FOUND', message: 'No existe.' },
    ],
    [
      'sin un cuerpo que se entienda',
      new Response('<html>', { status: 502 }),
      { status: 502, code: 'INTERNAL', message: ERROR_MESSAGES.INTERNAL },
    ],
  ])('los errores salen como ApiRequestError, %s', async (_case, response, expected) => {
    fetchMock.mockResolvedValue(response)

    const error = await fetchFile(ID).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiRequestError)
    expect(error).toMatchObject(expected)
  })

  it('sin conexión, o si se corta a la mitad, dice que no hubo conexión', async () => {
    const offline = { status: 0, message: 'No pudimos conectar con el servidor.' }
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(fetchFile(ID)).rejects.toMatchObject(offline)

    const cut = new Response('a medias')
    vi.spyOn(cut, 'blob').mockRejectedValue(new TypeError('network error'))
    fetchMock.mockResolvedValueOnce(cut)
    await expect(fetchFile(ID)).rejects.toMatchObject(offline)
  })

  it('al cancelar deja pasar la cancelación, que no es una falla de conexión', async () => {
    const controller = new AbortController()
    fetchMock.mockImplementation(async (_url, init) => {
      controller.abort()
      throw init!.signal!.reason
    })

    await expect(fetchFile(ID, controller.signal)).rejects.toMatchObject({ name: 'AbortError' })
  })
})
