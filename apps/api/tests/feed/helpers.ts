import type { FeedCount } from '@swipzen/shared/candidate'
import type { JobOfferCard, Paginated } from '@swipzen/shared/common'
import request from 'supertest'
import type { Prisma } from '../../src/generated/prisma/client'
import type { AuthHeaders } from '../candidates/helpers'
import { testApp } from '../helpers/app'
import { testPrisma } from '../helpers/db'
import { createEmployer, createJobOffer } from '../helpers/factories'

export const app = testApp()
export const FEED = '/api/v1/feed/jobs'

export type JobChanges = Prisma.JobOfferUncheckedUpdateInput

export async function createJobs(changes: JobChanges[]) {
  const { id: employerId } = await createEmployer()
  return Promise.all(
    changes.map(async (data) => {
      const { id } = await createJobOffer(employerId)
      return testPrisma.jobOffer.update({ where: { id }, data })
    }),
  )
}

export function getFeed(headers: AuthHeaders, query: object = {}) {
  return request(app).get(FEED).query(query).set(headers)
}

export function getCount(headers: AuthHeaders, query: object = {}) {
  return request(app).get(`${FEED}/count`).query(query).set(headers)
}

export function swipe(headers: AuthHeaders, id: string, direction: string = 'RIGHT') {
  return request(app).post(`${FEED}/${id}/swipe`).set(headers).send({ direction })
}

// Recorre todas las páginas, como lo haría la web.
export async function walkFeed(headers: AuthHeaders, query: object = {}) {
  const pages: JobOfferCard[][] = []
  let cursor: string | null = null
  do {
    const res = await getFeed(headers, cursor ? { ...query, cursor } : query)
    if (res.status !== 200) throw new Error(`El feed respondió ${res.status}`)
    const page: Paginated<JobOfferCard> = res.body
    pages.push(page.items)
    cursor = page.nextCursor
  } while (cursor)
  const { count }: FeedCount = (await getCount(headers, query)).body
  return { pages, ids: pages.flat().map((job) => job.id), count }
}
