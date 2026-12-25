import { expect, test } from '@playwright/test'
import {
  expectNoHorizontalOverflow,
  loginAs,
  menu,
  register,
  SEED_EMPLOYER,
} from '../../support/auth'

test('una empresa del seed ingresa y llega a su layout', async ({ page }) => {
  await loginAs(page, SEED_EMPLOYER)

  await expect(page).toHaveURL('/empresa')
  await expect(menu(page, 'Empresa')).toBeVisible()
})

test('una cuenta nueva de empresa llega a su inicio', async ({ page }) => {
  await register(page, /busco talento/i)

  await expect(page).toHaveURL('/empresa')
  await expect(menu(page, 'Empresa')).toBeVisible()
})

test('recorre todas las pantallas del menú sin desborde horizontal', async ({ page }) => {
  await loginAs(page, SEED_EMPLOYER)

  for (const [link, path] of [
    ['Matches', '/empresa/matches'],
    ['Perfil', '/empresa/perfil'],
    ['Ofertas', '/empresa'],
  ] as const) {
    await menu(page, 'Empresa').getByRole('link', { name: link }).click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('note')).toContainText('Datos de ejemplo')
    await expectNoHorizontalOverflow(page)
  }
})
