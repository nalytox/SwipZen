import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../../../src/api/auth'
import { ApiRequestError } from '../../../src/api/client'
import RecoverView from '../../../src/features/auth/RecoverView.vue'
import { mountView } from './mountView'

vi.mock('../../../src/api/auth')

const CONFIRMATION = 'Si existe una cuenta con ese correo, te enviamos un enlace'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('RecoverView sin token', () => {
  it('pide el correo y muestra siempre la misma confirmación', async () => {
    vi.mocked(authApi.forgotPassword).mockResolvedValueOnce(undefined)
    const { wrapper } = await mountView(RecoverView, '/recuperar')
    expect(wrapper.find('input[type="password"]').exists()).toBe(false)
    await wrapper.find('input[type="email"]').setValue('nadie@example.com')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(authApi.forgotPassword).toHaveBeenCalledWith({ email: 'nadie@example.com' })
    expect(wrapper.text()).toContain(CONFIRMATION)
  })

  it('con un email inválido no llama a la API', async () => {
    const { wrapper } = await mountView(RecoverView, '/recuperar')
    await wrapper.find('input[type="email"]').setValue('x')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(authApi.forgotPassword).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Ingresa un correo válido.')
  })
})

describe('RecoverView con token', () => {
  it('muestra el formulario de nueva contraseña', async () => {
    const { wrapper } = await mountView(RecoverView, '/recuperar?token=abc')
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
    expect(wrapper.find('input[type="email"]').exists()).toBe(false)
  })

  it('restablece con el token y vuelve a /ingresar', async () => {
    vi.mocked(authApi.resetPassword).mockResolvedValueOnce(undefined)
    const { wrapper, router } = await mountView(RecoverView, '/recuperar?token=abc')
    await wrapper.find('input[type="password"]').setValue('nueva1234')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(authApi.resetPassword).toHaveBeenCalledWith({ token: 'abc', password: 'nueva1234' })
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/ingresar'))
  })

  it('con TOKEN_INVALID muestra el mensaje de la API', async () => {
    vi.mocked(authApi.resetPassword).mockRejectedValueOnce(
      new ApiRequestError(400, 'TOKEN_INVALID', 'El enlace ya no es válido.'),
    )
    const { wrapper } = await mountView(RecoverView, '/recuperar?token=abc')
    await wrapper.find('input[type="password"]').setValue('nueva1234')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').text()).toContain('El enlace ya no es válido.')
  })
})
