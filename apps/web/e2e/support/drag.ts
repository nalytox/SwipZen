import type { Locator, Page } from '@playwright/test'

async function centerOf(card: Locator) {
  const box = await card.boundingBox()
  if (!box) throw new Error('The card is not visible, so it cannot be dragged')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

export async function mouseDrag(page: Page, card: Locator, deltaX: number) {
  const { x, y } = await centerOf(card)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + deltaX, y, { steps: 10 })
  await page.mouse.up()
}

// Synthetic pointer events, because Playwright has no API for a touch drag.
export async function touchDrag(card: Locator, deltaX: number) {
  const { x, y } = await centerOf(card)
  const base = { pointerId: 7, pointerType: 'touch', isPrimary: true, bubbles: true, clientY: y }
  await card.dispatchEvent('pointerdown', { ...base, clientX: x })
  for (let step = 1; step <= 5; step++) {
    await card.dispatchEvent('pointermove', { ...base, clientX: x + (deltaX * step) / 5 })
  }
  await card.dispatchEvent('pointerup', { ...base, clientX: x + deltaX })
}
