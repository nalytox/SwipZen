import { expect, test, type Page } from '@playwright/test'
import { loginAs, menu, SEED_EMPLOYER } from '../../support/auth'

async function openDeck(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await loginAs(page, SEED_EMPLOYER)
  await page
    .getByRole('link', { name: /ver postulantes/i })
    .first()
    .click()
  await expect(page.getByRole('button', { name: 'Aceptar' })).toBeVisible()
}

test('en un celular chico los botones del mazo quedan sobre el menú, sin bajar la página', async ({
  page,
}) => {
  await openDeck(page, 320, 568)

  const accept = page.getByRole('button', { name: 'Aceptar' })
  const button = (await accept.boundingBox())!
  const nav = (await menu(page, 'Empresa').boundingBox())!
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  expect(button.y + button.height).toBeLessThanOrEqual(nav.y)

  await accept.click()
  await expect(page.getByRole('heading', { level: 2 })).toBeVisible()
})

test('al avanzar con Tab, el foco no queda debajo de los botones', async ({ page }) => {
  await openDeck(page, 360, 640)

  await page.locator('[data-swipe-card]').focus()
  await page.keyboard.press('Tab')

  const link = page.getByRole('link', { name: 'Ver detalle' })
  await expect(link).toBeFocused()
  const focused = (await link.boundingBox())!
  const button = (await page.getByRole('button', { name: 'Rechazar' }).boundingBox())!
  expect(focused.y + focused.height).toBeLessThanOrEqual(button.y)
})

test('con la letra al doble, la tarjeta no se corta', async ({ page }) => {
  await openDeck(page, 375, 812)
  await page.addStyleTag({ content: 'html { font-size: 200% }' })

  const card = page.locator('[data-swipe-card] article')
  const right = await card.evaluate((el) => el.getBoundingClientRect().left + el.scrollWidth)
  expect(right).toBeLessThanOrEqual(375)
})
