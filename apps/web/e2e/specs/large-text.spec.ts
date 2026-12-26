import { expect, test } from '@playwright/test'
import {
  expectNoHorizontalOverflow,
  loginAs,
  menu,
  SEED_CANDIDATE,
  SEED_EMPLOYER,
} from '../support/auth'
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

      const links = menu(page, area).getByRole('link')
      await expect(links.first()).toBeVisible()
      for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 })

      await links.filter({ hasText: 'Perfil' }).click()
      const logout = page.getByRole('button', { name: 'Cerrar sesión' })
      await expect(logout).toBeInViewport({ ratio: 1 })
    })

    test(`${area}: con la letra al ${percent} % ninguna pantalla del menú se desborda`, async ({
      page,
    }) => {
      await setTextSize(page, percent)
      await loginAs(page, email)

      const links = menu(page, area).getByRole('link')
      await expect(links.first()).toBeVisible()
      for (const link of await links.all()) {
        await link.click()
        await expect(link).toHaveAttribute('aria-current', 'page')
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await expect(page.getByRole('status')).toHaveCount(0)
        await expectNoHorizontalOverflow(page)
      }
    })
  }
}
