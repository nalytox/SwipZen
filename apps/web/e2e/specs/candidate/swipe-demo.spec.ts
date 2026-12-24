import { expect, test, type Page } from '@playwright/test'
import { mouseDrag, touchDrag } from '../../support/drag'

const TITLES = [
  'Desarrolladora o desarrollador frontend Vue',
  'Analista de datos junior',
  'Diseñadora o diseñador UX',
  'Ejecutiva o ejecutivo de atención al cliente',
  'Técnica o técnico en mantenimiento eléctrico',
]

function topCard(page: Page) {
  return page.locator('[data-swipe-card]')
}

async function expectTopCard(page: Page, title: string) {
  // The card underneath is inert and aria-hidden, so only the top one exposes its heading.
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(title)
}

function likedCounter(page: Page) {
  return page.getByText(/Te interesan: \d+/)
}

test('la demo del mazo responde al teclado, los botones y el arrastre hasta vaciarse', async ({
  page,
}, testInfo) => {
  await page.goto('/demo/mazo')
  await expectTopCard(page, TITLES[0]!)
  await expect(likedCounter(page)).toHaveText('Te interesan: 0')

  await topCard(page).focus()
  await page.keyboard.press('ArrowLeft')
  await expectTopCard(page, TITLES[1]!)
  await expect(likedCounter(page)).toHaveText('Te interesan: 0')

  await page.getByRole('button', { name: 'Me interesa', exact: true }).click()
  await expectTopCard(page, TITLES[2]!)
  await expect(likedCounter(page)).toHaveText('Te interesan: 1')

  await mouseDrag(page, topCard(page), 160)
  await expectTopCard(page, TITLES[3]!)
  await expect(likedCounter(page)).toHaveText('Te interesan: 2')

  if (testInfo.project.name === 'mobile') {
    await touchDrag(topCard(page), 160)
  } else {
    await topCard(page).focus()
    await page.keyboard.press('ArrowRight')
  }
  await expectTopCard(page, TITLES[4]!)
  await expect(likedCounter(page)).toHaveText('Te interesan: 3')

  await page.getByRole('button', { name: 'No me interesa', exact: true }).click()
  await expect(page.getByText('No quedan ofertas')).toBeVisible()
  await expect(topCard(page)).toHaveCount(0)
  await expect(likedCounter(page)).toHaveText('Te interesan: 3')

  await page.getByRole('button', { name: 'Reiniciar' }).click()
  await expectTopCard(page, TITLES[0]!)
  await expect(likedCounter(page)).toHaveText('Te interesan: 0')
  await expect(topCard(page)).toBeFocused()
})

test('un arrastre bajo el umbral devuelve la tarjeta sin decidir', async ({ page }, testInfo) => {
  await page.goto('/demo/mazo')
  await expectTopCard(page, TITLES[0]!)

  if (testInfo.project.name === 'mobile') {
    await touchDrag(topCard(page), 60)
  } else {
    await mouseDrag(page, topCard(page), 60)
  }

  await expect(topCard(page)).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)')
  await expectTopCard(page, TITLES[0]!)
  await expect(likedCounter(page)).toHaveText('Te interesan: 0')
})

test('en 375×812 la tarjeta y los botones caben sin desbordar', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Solo aplica al viewport móvil')
  await page.goto('/demo/mazo')
  await expectTopCard(page, TITLES[0]!)

  const card = await topCard(page).boundingBox()
  const accept = await page.getByRole('button', { name: 'Me interesa', exact: true }).boundingBox()
  const reject = await page
    .getByRole('button', { name: 'No me interesa', exact: true })
    .boundingBox()
  expect(card && accept && reject).toBeTruthy()
  for (const box of [card, accept, reject]) {
    if (!box) continue
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(375)
  }
  if (card && accept) expect(accept.y).toBeGreaterThan(card.y + card.height)

  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
  expect(scrollWidth).toBeLessThanOrEqual(375)
})
