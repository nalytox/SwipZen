import { flushPromises } from '@vue/test-utils'
import type { AuthResponse } from '@swipzen/shared/common'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../../src/api/auth'
import { ApiRequestError } from '../../../src/api/client'
import LoginView from '../../../src/features/auth/LoginView.vue'
import { mountView } from './mountView'

vi.mock('../../../src/api/auth')

const session: AuthResponse = {
  accessToken: 'access-1',
  user: { id: '7c1e1d6e-6f2b-4f53-9d3c-3f0f8f6f4a11', email: 'ana@example.com', role: 'CANDIDATE' },
}

beforeEach(() => {
  vi.clearAllMocks()
})

async function submit(path: string, email: string, password: string) {
  const mounted = await mountView(LoginView, path)
  await mounted.wrapper.find('input[type="email"]').setValue(email)
  await mounted.wrapper.find('input[type="password"]').setValue(password)
  await mounted.wrapper.find('form').trigger('submit')
  await flushPromises()
  return mounted
}

describe('LoginView', () => {
  it('con un email inválido no llama a la API y muestra el error del campo', async () => {
    const { wrapper } = await submit('/ingresar', 'no-es-correo', 'secreto123')
    expect(authApi.login).not.toHaveBeenCalled()
    const email = wrapper.find('input[type="email"]')
    expect(email.attributes('aria-invalid')).toBe('true')
    expect(wrapper.text()).toContain('Ingresa un correo válido.')
  })

  it('con INVALID_CREDENTIALS muestra el mensaje de la API', async () => {
    vi.mocked(authApi.login).mockRejectedValueOnce(
      new ApiRequestError(401, 'INVALID_CREDENTIALS', 'El email o la contraseña no son correctos.'),
    )
    const { wrapper } = await submit('/ingresar', 'ana@example.com', 'secreto123')
    expect(authApi.login).toHaveBeenCalledWith({ email: 'ana@example.com', password: 'secreto123' })
    expect(wrapper.find('[role="alert"]').text()).toContain(
      'El email o la contraseña no son correctos.',
    )
  })

  it('tras ingresar va al inicio del rol', async () => {
    vi.mocked(authApi.login).mockResolvedValueOnce(session)
    const { router } = await submit('/ingresar', 'ana@example.com', 'secreto123')
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('candidate.home'))
  })

  it('tras ingresar sigue un redirect interno', async () => {
    vi.mocked(authApi.login).mockResolvedValueOnce(session)
    const { router } = await submit(
      '/ingresar?redirect=/candidato?tab=2',
      'ana@example.com',
      'secreto123',
    )
    await vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe('/candidato?tab=2'))
  })

  it('ignora un redirect externo', async () => {
    vi.mocked(authApi.login).mockResolvedValueOnce(session)
    const { router } = await submit(
      '/ingresar?redirect=https://evil.example',
      'ana@example.com',
      'secreto123',
    )
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('candidate.home'))
  })
})
