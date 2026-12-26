import { expect, type Page } from '@playwright/test'
import { expectNoHorizontalOverflow } from '../../support/auth'
import { COMPANY, OWN_DECK, OWN_FILTERS, test } from '../../pages/candidate/offers'

const RANCAGUA = '06101'
// About 7 km from Rancagua.
const MACHALI = '06108'
const SANTIAGO = '13101'

function topCard(page: Page) {
  return page.getByRole('group', { name: 'Ofertas: tarjeta actual' })
}

async function openFilters(page: Page, path = OWN_DECK) {
  await page.goto(`${path}&filtros=1`)
  const panel = page.getByRole('region', { name: 'Filtros' })
  return {
    panel,
    button: (name: string) => panel.getByRole('button', { name, exact: true }),
  }
}

test('la distancia sale de la comuna del perfil, y las remotas pasan siempre', async ({
  page,
  own,
}) => {
  await own.createOffers([
    { title: 'Cajera en Machalí', modality: 'ONSITE', comunaCode: MACHALI },
    { title: 'Vendedora en Santiago', modality: 'HYBRID', comunaCode: SANTIAGO },
    { title: 'Soporte remoto', modality: 'REMOTE' },
  ])
  await own.signUp({ comunaCode: RANCAGUA })
  const { panel, button } = await openFilters(page)
  await expect(button('Ver 3 ofertas')).toBeEnabled()
  await expect(panel.getByText('Sin límite')).toBeVisible()

  await button('Más cerca').click()
  await expect(panel.getByText('Hasta 100 km')).toBeVisible()
  await expect(panel.getByText('de Rancagua')).toBeVisible()
  await button('Más cerca').click()
  await expect(panel.getByText('Hasta 50 km')).toBeVisible()
  await expect(button('Ver 2 ofertas')).toBeEnabled()
  for (const km of [25, 10, 5]) {
    await button('Más cerca').click()
    await expect(panel.getByText(`Hasta ${km} km`)).toBeVisible()
  }
  await expect(button('Ver 1 oferta')).toBeEnabled()
  await button('Más lejos').click()
  await button('Más lejos').click()
  await expect(panel.getByText('Hasta 25 km')).toBeVisible()
  await expectNoHorizontalOverflow(page)
  await button('Ver 2 ofertas').click()

  await expect(topCard(page).getByRole('heading')).toHaveText('Cajera en Machalí')
  await expect(page.getByRole('link', { name: '2 filtros', exact: true })).toBeVisible()
  await page.reload()
  await expect(topCard(page).getByRole('heading')).toHaveText('Cajera en Machalí')
})

test('sin comuna en el perfil se elige en los filtros, y con solo remoto no aplica', async ({
  page,
  own,
}) => {
  await own.createOffers([
    { title: 'Cajera en Machalí', modality: 'ONSITE', comunaCode: MACHALI },
    { title: 'Vendedora en Santiago', modality: 'HYBRID', comunaCode: SANTIAGO },
    { title: 'Soporte remoto', modality: 'REMOTE' },
  ])
  await own.signUp()
  const { panel, button } = await openFilters(page)
  await panel.getByLabel('Tu comuna').selectOption(SANTIAGO)
  await button('Más cerca').click()
  await button('Más cerca').click()
  await expect(panel.getByText('de Santiago', { exact: true })).toBeVisible()
  await expect(button('Ver 2 ofertas')).toBeEnabled()

  await button('Remoto').click()
  await expect(panel.getByText('No aplica')).toBeVisible()
  await expect(button('Ver 1 oferta')).toBeEnabled()
  await button('Limpiar').click()
  await expect(panel.getByText('Sin límite')).toBeVisible()
})

test('filtra por jornada, contrato, experiencia, estudios, idioma e inclusión', async ({
  page,
  own,
}) => {
  await own.createOffers([
    {
      title: 'La que calza',
      workSchedule: 'Parcial',
      contractType: 'Plazo fijo',
      experienceLevel: 'Sin experiencia',
      educationLevel: 'Técnicos',
      language: 'Inglés',
      isInclusive: true,
    },
    {
      title: 'Sin estudios ni idioma',
      workSchedule: 'Parcial',
      contractType: 'Plazo fijo',
      experienceLevel: 'Sin experiencia',
    },
    { title: 'Otra', workSchedule: 'Completa', educationLevel: 'Universitarios' },
  ])
  await own.signUp()
  const { panel, button } = await openFilters(page)
  const count = (name: string) => expect(button(name)).toBeEnabled()
  const choose = (label: string, value: string) =>
    panel.getByLabel(label, { exact: true }).selectOption({ label: value })
  await count('Ver 3 ofertas')
  await choose('Estudios', 'Técnicos')
  await count('Ver 2 ofertas')
  await choose('Otro idioma', 'No piden')
  await count('Ver 1 oferta')
  await choose('Otro idioma', 'Cualquiera')
  await choose('Estudios', 'Cualquiera')
  await count('Ver 3 ofertas')
  await choose('Jornada', 'Parcial')
  await count('Ver 2 ofertas')
  await choose('Contrato', 'Plazo fijo')
  await choose('Experiencia', 'Sin experiencia')
  await count('Ver 2 ofertas')
  await button('Inclusión laboral').click()
  await count('Ver 1 oferta')
  await button('Ver 1 oferta').click()
  await expect(page.getByRole('link', { name: '5 filtros', exact: true })).toBeVisible()
  await expect(topCard(page).getByRole('heading')).toHaveText('La que calza')

  await page.reload()
  await expect(topCard(page).getByRole('heading')).toHaveText('La que calza')
})

test('oculta las ofertas de la empresa donde trabaja', async ({ page, own }) => {
  await own.createOffers([{ title: 'En mi propia empresa' }])
  await own.signUp({ company: COMPANY.name.toUpperCase() })
  const { button } = await openFilters(page)
  await expect(button('Ver 1 oferta')).toBeEnabled()
  await button('Ocultar mi empresa actual').click()
  await expect(button('Ninguna oferta con estos filtros')).toBeDisabled()
})

for (const [shape, ratio] of [
  ['WIDE', 3],
  ['SQUARE', 1],
] as const) {
  test(`la tarjeta muestra la imagen de la empresa (${shape})`, async ({ page, own }) => {
    await own.createOffers([{ title: 'Con imagen', modality: 'HYBRID' }], shape)
    await own.signUp()
    await page.goto(`/candidato?${OWN_FILTERS}`)
    const card = topCard(page)
    await expect(card.getByRole('heading')).toHaveText('Con imagen')
    await expect(card).toContainText(COMPANY.name)
    await expect(card).toContainText(`Híbrido en ${COMPANY.city}`)
    const image = card.locator('img')
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
    const box = await image.boundingBox()
    expect(box!.width / box!.height).toBeCloseTo(ratio, 1)
    for (const name of ['Descartar', 'Me interesa']) {
      await expect(page.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 })
    }
    await expectNoHorizontalOverflow(page)
  })
}

test('la comuna se guarda en Perfil', async ({ page, own }) => {
  await own.signUp()
  await page.goto('/candidato/perfil')
  await page.getByRole('button', { name: 'Editar' }).first().click()
  await page.getByLabel('Comuna', { exact: true }).selectOption(RANCAGUA)
  await page.getByRole('button', { name: 'Guardar perfil' }).click()
  await expect(page.getByText('Guardamos tu perfil.')).toBeVisible()
  const { panel, button } = await openFilters(page)
  await button('Más cerca').click()
  await expect(panel.getByText('de Rancagua')).toBeVisible()
})
