import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { expect, test as base, type Page } from '@playwright/test'
import type { JobCategory, Modality } from '@swipzen/shared/common'
import { Client } from 'pg'
import { SEED_PASSWORD } from '../../support/auth'

const API_URL = 'http://localhost:3000/api/v1'
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '::1']

// Marks every account made here. Offers, swipes and profiles hang from one of them.
const EMAIL_PREFIX = 'e2e-explorar-'
const LOCK_KEY = 20_230_001
const LOCK_WAIT_MS = 5 * 60_000

// No other offer pays this much in dollars, so with these filters only the ones made here show up.
export const OWN_SALARY = 90_000
export const OWN_FILTERS = `sueldo=${OWN_SALARY}&moneda=USD`
export const OWN_DECK = `/candidato?${OWN_FILTERS}`

export const COMPANY = {
  name: 'Taller Tres Quillayes',
  description: 'Restauramos muebles y enseñamos el oficio.',
  city: 'Curicó',
  country: 'Chile',
}

export interface OfferInput {
  title: string
  modality?: Modality
  category?: JobCategory
  salaryMin?: number | null
  salaryMax?: number | null
  salaryCurrency?: string
  benefits?: string
  questions?: string[]
}

export interface CreatedOffer {
  id: string
  title: string
}

export function sectionsOf(title: string) {
  return {
    summary: `Resumen de ${title}.`,
    responsibilities: `Tareas de ${title}.`,
    experience: `Experiencia para ${title}.`,
    profile: `Perfil para ${title}.`,
  }
}

function localClient(): Client {
  if (!process.env.DATABASE_URL) {
    try {
      process.loadEnvFile(fileURLToPath(new URL('../../../../../.env', import.meta.url)))
    } catch {
      // Without the file, the check below explains what is missing.
    }
  }
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error('DATABASE_URL is missing: the E2E offers need a database')
  const client = new Client({ connectionString })
  // Read from the client and not from the URL, where "?host=" would replace the one in sight.
  if (!LOCAL_HOSTS.includes(client.host)) {
    throw new Error(`The E2E offers only go into a local database (received: "${client.host}")`)
  }
  return client
}

async function removeOwnData(client: Client) {
  const own = [`${EMAIL_PREFIX}%@example.com`]
  await client.query(
    `DELETE FROM job_offers WHERE employer_id IN (
       SELECT e.id FROM employer_profiles e JOIN users u ON u.id = e.user_id WHERE u.email LIKE $1)`,
    own,
  )
  await client.query('DELETE FROM users WHERE email LIKE $1', own)
}

async function createCompany(client: Client): Promise<string> {
  const userId = randomUUID()
  const employerId = randomUUID()
  // Nobody signs in as this company, so its password does not have to be a real hash.
  await client.query(
    `INSERT INTO users (id, email, password_hash, role, updated_at)
     VALUES ($1, $2, 'none', 'EMPLOYER', now())`,
    [userId, `${EMAIL_PREFIX}${userId}@example.com`],
  )
  await client.query(
    `INSERT INTO employer_profiles
       (id, user_id, company_name, description, city, country, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, now())`,
    [employerId, userId, COMPANY.name, COMPANY.description, COMPANY.city, COMPANY.country],
  )
  return employerId
}

async function insertOffer(
  client: Client,
  employerId: string,
  offer: OfferInput,
  publishedAt: Date,
): Promise<CreatedOffer> {
  const id = randomUUID()
  const { summary, responsibilities, experience, profile } = sectionsOf(offer.title)
  await client.query(
    `INSERT INTO job_offers
       (id, employer_id, title, company_name, location, modality, contract_type, category,
        salary_min, salary_max, salary_currency, summary, section_responsibilities,
        section_experience, section_profile, section_benefits, status, published_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, 'Indefinido', $7, $8, $9, $10, $11, $12, $13, $14, $15,
        'ACTIVE', $16, now())`,
    [
      id,
      employerId,
      offer.title,
      COMPANY.name,
      COMPANY.city,
      offer.modality ?? 'HYBRID',
      offer.category ?? 'Otra',
      offer.salaryMin ?? null,
      offer.salaryMax === undefined ? OWN_SALARY + 5_000 : offer.salaryMax,
      offer.salaryCurrency ?? 'USD',
      summary,
      responsibilities,
      experience,
      profile,
      offer.benefits ?? null,
      // As text, because the column has no zone and pg would write a Date in local time.
      publishedAt.toISOString(),
    ],
  )
  for (const [index, text] of (offer.questions ?? []).entries()) {
    await client.query(
      `INSERT INTO job_questions (id, job_offer_id, text, position, updated_at)
       VALUES ($1, $2, $3, $4, now())`,
      [randomUUID(), id, text, index + 1],
    )
  }
  return { id, title: offer.title }
}

async function createOffers(client: Client, offers: OfferInput[]): Promise<CreatedOffer[]> {
  const employerId = await createCompany(client)
  const now = Date.now()
  const created: CreatedOffer[] = []
  for (const [index, offer] of offers.entries()) {
    created.push(await insertOffer(client, employerId, offer, new Date(now - index * 1000)))
  }
  return created
}

async function signUp(page: Page, { withProfile = true } = {}) {
  // Shares its cookies with the page, so the next page.goto() is already signed in.
  const registered = await page.request.post(`${API_URL}/auth/register`, {
    data: {
      email: `${EMAIL_PREFIX}${randomUUID()}@example.com`,
      password: SEED_PASSWORD,
      role: 'CANDIDATE',
    },
  })
  expect(registered.status()).toBe(201)
  if (!withProfile) return
  const { accessToken } = await registered.json()
  const saved = await page.request.put(`${API_URL}/candidates/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    data: { firstName: 'Rocío', lastName: 'Paredes' },
  })
  expect(saved.ok()).toBe(true)
}

interface OwnData {
  // In the order given: the first one is the newest, and so the one on top.
  createOffers: (offers: OfferInput[]) => Promise<CreatedOffer[]>
  signUp: (options?: { withProfile?: boolean }) => Promise<void>
}

export const test = base.extend<{ own: OwnData }>({
  // Every candidate sees every active offer, so only one test at a time can have its own. The lock
  // goes with the connection: if the process dies, it is free again and the next test cleans up.
  own: [
    async ({ page }, use) => {
      const client = localClient()
      await client.connect()
      try {
        await client.query('SELECT pg_advisory_lock($1)', [LOCK_KEY])
        await removeOwnData(client)
        await use({
          createOffers: (offers) => createOffers(client, offers),
          signUp: (options) => signUp(page, options),
        })
        await removeOwnData(client)
      } finally {
        await client.end()
      }
    },
    { timeout: LOCK_WAIT_MS },
  ],
})
