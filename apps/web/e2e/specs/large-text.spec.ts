import { expect, test } from '@playwright/test'
import { loginAs, menu, SEED_CANDIDATE, SEED_EMPLOYER } from '../support/auth'
import { setTextSize } from '../support/textSize'

for (const [area, email] of [
  ['Candidato', SEED_CANDIDATE],
  ['Empresa', SEED_EMPLOYER],
] as const) {
  for (const percent of [150, 200]) {
    test(`${area}: con la letra al ${percent} % se llega a todo el menú y a cerrar sesión`, async ({
      page,
    }) => {
      await setTextSize(page, percent)
      await loginAs(page, email)

      await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeInViewport({ ratio: 1 })
      const links = menu(page, area).getByRole('link')
      await expect(links.first()).toBeVisible()
      for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 })
    })
  }
}
