import { expect, test, type Locator } from '@playwright/test'
import { expectNoHorizontalOverflow, menu, register } from '../../support/auth'

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

async function expectLoaded(image: Locator) {
  await expect
    .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
    .toBeGreaterThan(0)
}

test('una empresa nueva completa su perfil, sube su logo y todo sigue ahí al recargar', async ({
  page,
}) => {
  await register(page, /busco talento/i)
  await expect(page).toHaveURL('/empresa')
  await menu(page, 'Empresa').getByRole('link', { name: 'Perfil' }).click()

  await expect(page.getByLabel('Nombre de la empresa')).toHaveValue('')
  await expectNoHorizontalOverflow(page)
  await page.getByLabel('Nombre de la empresa').fill('Panadería Tres Hornos')
  await page.getByLabel('Descripción').fill('Pan de masa madre.\nSomos nueve personas.')
  await page.getByLabel('Ciudad').fill('San Fernando')
  await page.getByLabel('País').fill('Chile')
  await page.getByLabel('Sitio web').fill('https://treshornos.example')
  await page.getByLabel('Correo de contacto').fill('Personas@TresHornos.example')
  await page.getByRole('button', { name: 'Guardar perfil' }).click()

  await expect(page.getByText('Guardamos el perfil de tu empresa.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Editar perfil' })).toBeFocused()

  const logo = page.getByRole('img', { name: 'Logo de Panadería Tres Hornos' })
  const file = { name: 'logo.png', mimeType: 'image/png' }
  await page.getByLabel('Subir logo').setInputFiles({ ...file, buffer: Buffer.from('texto') })
  await expect(page.getByRole('alert')).toContainText('no está permitido')
  await expect(logo).toHaveCount(0)

  await page.getByLabel('Subir logo').setInputFiles({ ...file, buffer: PNG })
  await expect(page.getByText('Actualizaste el logo.')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expectLoaded(logo)

  await page.reload()

  await expect(page.getByRole('heading', { name: 'Panadería Tres Hornos' })).toBeVisible()
  await expect(page.getByText('San Fernando, Chile')).toBeVisible()
  await expect(page.getByText('Somos nueve personas.')).toHaveText(
    'Pan de masa madre.\nSomos nueve personas.',
    { useInnerText: true },
  )
  await expect(page.getByRole('link', { name: 'https://treshornos.example' })).toBeVisible()
  await expect(page.getByText('personas@treshornos.example')).toBeVisible()
  await expect(page.getByText('Sin completar')).toHaveCount(1)
  await expectLoaded(logo)
  await expectNoHorizontalOverflow(page)
})
