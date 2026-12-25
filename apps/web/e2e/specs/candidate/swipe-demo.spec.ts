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

// The demo card has no links of its own, and only a real browser retargets clicks on capture.
async function addLinkToTopCard(page: Page) {
  await topCard(page).evaluate((card) => {
    const link = document.createElement('a')
    link.href = '#detalle'
    link.textContent = 'Ver detalle'
    link.style.cssText = 'position:absolute;left:40%;top:50%;padding:12px'
    card.append(link)
  })
  return page.getByRole('link', { name: 'Ver detalle' })
}

test('un enlace dentro de la tarjeta recibe el clic', async ({ page }) => {
  await page.goto('/demo/mazo')
  const link = await addLinkToTopCard(page)

  await link.click()

  await expect(page).toHaveURL(/#detalle$/)
  await expectTopCard(page, TITLES[0]!)
})

test('un arrastre que parte sobre un enlace hace swipe sin abrirlo', async ({ page }) => {
  await page.goto('/demo/mazo')
  const link = await addLinkToTopCard(page)

  await mouseDrag(page, link, 160)

  await expectTopCard(page, TITLES[1]!)
  await expect(page).not.toHaveURL(/#detalle$/)
})

for (const key of ['ArrowRight', 'Enter']) {
  test(`mantener ${key} apretada decide una sola tarjeta`, async ({ page }) => {
    await page.goto('/demo/mazo')
    await expectTopCard(page, TITLES[0]!)
    if (key === 'Enter') {
      await page.getByRole('button', { name: 'Me interesa', exact: true }).focus()
    } else {
      await topCard(page).focus()
    }

    // Playwright marks every down after the first one as an auto-repeat, like a held key.
    for (let i = 0; i < 20; i++) {
      await page.keyboard.down(key)
      await page.waitForTimeout(50)
    }
    await page.keyboard.up(key)

    await expectTopCard(page, TITLES[1]!)
    await expect(likedCounter(page)).toHaveText('Te interesan: 1')
  })
}

test('la tarjeta que sale no agrega desplazamiento horizontal', async ({ page }) => {
  await page.goto('/demo/mazo')
  await expectTopCard(page, TITLES[0]!)

  // Sampled in the page, frame by frame: the exit lasts 250 ms and a round trip could miss it.
  const { overflow, cardRight } = await page.evaluate(async () => {
    const root = document.documentElement
    const card = document.querySelector('[data-swipe-card]')
    document.querySelector<HTMLElement>('button[aria-label="Me interesa"]')?.click()
    let overflow = 0
    let cardRight = 0
    while (card?.isConnected) {
      overflow = Math.max(overflow, root.scrollWidth - root.clientWidth)
      cardRight = Math.max(cardRight, card.getBoundingClientRect().right - root.clientWidth)
      await new Promise(requestAnimationFrame)
    }
    return { overflow, cardRight }
  })

  expect(cardRight).toBeGreaterThan(0)
  expect(overflow).toBe(0)
})

test('las flechas siguen decidiendo con el foco en un botón del mazo', async ({ page }) => {
  await page.goto('/demo/mazo')
  await expectTopCard(page, TITLES[0]!)
  await page.getByRole('button', { name: 'No me interesa', exact: true }).focus()

  await page.keyboard.press('ArrowRight')
  await expectTopCard(page, TITLES[1]!)
  await page.keyboard.press('ArrowRight')
  await expectTopCard(page, TITLES[2]!)

  await expect(likedCounter(page)).toHaveText('Te interesan: 2')
})
