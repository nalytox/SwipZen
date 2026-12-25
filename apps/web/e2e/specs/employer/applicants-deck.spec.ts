import { expect, test, type Page } from '@playwright/test'
import { loginAs, menu, SEED_EMPLOYER } from '../../support/auth'
import { setTextSize } from '../../support/textSize'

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

for (const [percent, width, height] of [
  [100, 360, 640],
  [150, 375, 667],
  [200, 320, 568],
] as const) {
  test(`con la letra al ${percent} %, la tarjeta no se corta y Tab no deja nada debajo de una barra`, async ({
    page,
  }) => {
    await setTextSize(page, percent)
    await openDeck(page, width, height)

    const card = page.locator('[data-swipe-card] article')
    const right = await card.evaluate((el) => el.getBoundingClientRect().left + el.scrollWidth)
    expect(right).toBeLessThanOrEqual(width)

    await page.locator('[data-swipe-card]').focus()
    for (const stop of ['Ver detalle', 'Rechazar', 'Aceptar', 'Ofertas']) {
      await page.keyboard.press('Tab')
      const { text, covered } = await page.evaluate(() => {
        const el = document.activeElement!
        const { left, right, top, bottom } = el.getBoundingClientRect()
        const middle = (left + right) / 2
        const covered = [top + 2, bottom - 2].some(
          (y) => !el.contains(document.elementFromPoint(middle, y)),
        )
        return { text: el.textContent!.trim(), covered }
      })
      expect(text).toBe(stop)
      expect(covered, stop).toBe(false)
    }
  })
}

test('al enfocar un botón que ya está fijo la página no se mueve', async ({ page }) => {
  await openDeck(page, 360, 640)
  await page.evaluate(() => window.scrollTo(0, 40))
  const scrollY = () => page.evaluate(() => window.scrollY)
  expect(await scrollY()).toBe(40)

  for (const name of ['Cerrar sesión', 'Aceptar']) {
    await page.getByRole('button', { name }).focus()
    expect(await scrollY(), name).toBe(40)
  }
})
