import type { Page } from '@playwright/test'

// The text size setting of the browser. Changing the size of html from the page is not the same: it
// leaves out the media queries in rem.
export async function setTextSize(page: Page, percent: number) {
  const size = (16 * percent) / 100
  const devtools = await page.context().newCDPSession(page)
  await devtools.send('Page.setFontSizes', { fontSizes: { standard: size, fixed: size } })
}
