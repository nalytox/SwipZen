import { beforeEach, describe, expect, it, vi } from 'vitest'
import { env } from '../src/config/env'

type Listen = (port: number, done: (error?: Error) => void) => void

const listen = vi.hoisted(() => vi.fn<Listen>())
vi.mock('../src/app', () => ({ createApp: () => ({ listen }) }))

async function startServer() {
  const { logger } = await import('../src/lib/logger')
  const info = vi.spyOn(logger, 'info')
  await import('../src/server')
  return info
}

describe('server', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('al quedar escuchando informa NODE_ENV y el puerto', async () => {
    listen.mockImplementation((_port, done) => done())
    const info = await startServer()
    expect(listen).toHaveBeenCalledWith(env.port, expect.any(Function))
    expect(info.mock.calls).toEqual([[{ nodeEnv: 'test', port: env.port }, 'API lista']])
  })

  it('con el puerto ocupado se cae en vez de decir que está lista', async () => {
    listen.mockImplementation((_port, done) => done(new Error('EADDRINUSE')))
    await expect(startServer()).rejects.toThrow('EADDRINUSE')
  })
})
