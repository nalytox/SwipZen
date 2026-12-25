import { randomUUID } from 'node:crypto'
import { expect, type Page } from '@playwright/test'

// Public demo users created by `npm run db:seed`.
export const SEED_PASSWORD = 'Demo1234!'
export const SEED_CANDIDATE = 'candidato1@example.com'
export const SEED_EMPLOYER = 'empresa1@example.com'

export async function submitLogin(page: Page, email: string, password: string) {
  await page.getByLabel('Correo').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Ingresar' }).click()
}

export async function loginAs(page: Page, email: string) {
  await page.goto('/ingresar')
  await submitLogin(page, email, SEED_PASSWORD)
}

export async function register(page: Page, role: RegExp) {
  await page.goto('/registro')
  await page.getByRole('radio', { name: role }).check({ force: true })
  await page.getByLabel('Correo').fill(`e2e-${randomUUID()}@example.com`)
  await page.getByLabel('Contraseña').fill(SEED_PASSWORD)
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
}

export function menu(page: Page, area: 'Candidato' | 'Empresa') {
  // The layout renders one menu per breakpoint and hides the other.
  return page.getByRole('navigation', { name: `Menú de ${area}` }).filter({ visible: true })
}

export async function logout(page: Page) {
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
}

export async function expectNoHorizontalOverflow(page: Page) {
  const { scroll, client } = await page.evaluate(() => {
    // #app clips what sticks out, which would hide the overflow from scrollWidth.
    const app = document.querySelector<HTMLElement>('#app')!
    app.style.overflowX = 'visible'
    const { scrollWidth, clientWidth } = document.documentElement
    app.style.overflowX = ''
    return { scroll: scrollWidth, client: clientWidth }
  })
  expect(scroll).toBeLessThanOrEqual(client)
}
