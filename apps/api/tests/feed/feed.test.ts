import { JobOfferCardSchema, paginated, type Modality } from '@swipzen/shared/common'
import request from 'supertest'
import { beforeEach, describe, expect, it } from 'vitest'
import { loginWithoutProfile } from '../candidates/helpers'
import { loginAs } from '../helpers/auth'
import { resetDb, testPrisma } from '../helpers/db'
import { app, createJobs, FEED, getCount, getFeed, walkFeed, type JobChanges } from './helpers'

const NO_SALARY = { salaryMin: null, salaryMax: null, salaryCurrency: null }
const CardPageSchema = paginated(JobOfferCardSchema.strict())

function day(n: number) {
  return new Date(Date.UTC(2026, 0, n, 12))
}

beforeEach(async () => {
  await resetDb()
})

describe('GET /feed/jobs', () => {
  it('excluye borradores, pausadas, cerradas, borradas y las que ya deslizó', async () => {
    const me = await loginAs('CANDIDATE')
    const other = await loginAs('CANDIDATE')
    const [open, , , , , left, right] = await createJobs([
      {},
      { status: 'DRAFT', publishedAt: null },
      { status: 'PAUSED' },
      { status: 'CLOSED' },
      { deletedAt: new Date() },
      {},
      {},
    ])
    await testPrisma.jobSwipe.createMany({
      data: [
        { candidateId: me.profileId, jobOfferId: left!.id, direction: 'LEFT' },
        { candidateId: me.profileId, jobOfferId: right!.id, direction: 'RIGHT' },
        { candidateId: other.profileId, jobOfferId: open!.id, direction: 'LEFT' },
      ],
    })
    expect(await walkFeed(me.headers)).toMatchObject({ ids: [open!.id], count: 1 })
  })

  it('una cuenta sin perfil ve todas las abiertas', async () => {
    const { headers } = await loginWithoutProfile()
    const [job] = await createJobs([{}])
    const { profileId } = await loginAs('CANDIDATE')
    await testPrisma.jobSwipe.create({
      data: { candidateId: profileId, jobOfferId: job!.id, direction: 'LEFT' },
    })
    expect(await walkFeed(headers)).toMatchObject({ ids: [job!.id], count: 1 })
  })

  it('responde solo los campos de JobOfferCard', async () => {
    const { headers } = await loginAs('CANDIDATE')
    const [job] = await createJobs([
      { salaryMin: 900_000, salaryMax: 1_200_000, salaryCurrency: 'CLP', publishedAt: day(1) },
    ])
    const { userId } = await testPrisma.employerProfile.findUniqueOrThrow({
      where: { id: job!.employerId },
    })
    const [logo, image] = await Promise.all(
      (['LOGO', 'COMPANY_IMAGE'] as const).map((kind) =>
        testPrisma.file.create({
          data: {
            ownerUserId: userId,
            kind,
            storageKey: `${kind}-de-prueba`,
            mime: 'image/png',
            size: 1,
            originalName: 'imagen.png',
          },
        }),
      ),
    )
    await testPrisma.employerProfile.update({
      where: { id: job!.employerId },
      data: { logoFileId: logo!.id, imageFileId: image!.id, imageShape: 'WIDE' },
    })
    const res = await getFeed(headers)
    expect(res.status).toBe(200)
    expect(CardPageSchema.parse(res.body)).toEqual({
      items: [
        {
          id: job!.id,
          title: 'Desarrollador',
          companyName: 'Acme',
          logoFileId: logo!.id,
          companyImageFileId: image!.id,
          companyImageShape: 'WIDE',
          imageFileId: null,
          location: 'Santiago',
          modality: 'REMOTE',
          contractType: 'Indefinido',
          category: 'Tecnología y datos',
          salaryMin: 900_000,
          salaryMax: 1_200_000,
          salaryCurrency: 'CLP',
          summary: 'Resumen',
          publishedAt: '2026-01-01T12:00:00.000Z',
        },
      ],
      nextCursor: null,
    })
  })

  it('sin ofertas responde una página vacía y cero', async () => {
    const { headers } = await loginAs('CANDIDATE')
    expect((await getFeed(headers)).body).toEqual({ items: [], nextCursor: null })
    expect((await getCount(headers)).body).toEqual({ count: 0 })
  })
})

describe('paginación', () => {
  it('recorre 25 ofertas con fechas repetidas, de la más nueva a la más antigua', async () => {
    const { headers } = await loginAs('CANDIDATE')
    // Siete por fecha: los dos cortes de página caen dentro de un grupo repetido.
    const jobs = await createJobs(
      Array.from({ length: 25 }, (_, i) => ({ publishedAt: day(1 + Math.floor(i / 7)) })),
    )
    const expected = jobs
      .sort((a, b) => b.publishedAt!.getTime() - a.publishedAt!.getTime() || (a.id < b.id ? 1 : -1))
      .map((job) => job.id)
    const { pages, ids, count } = await walkFeed(headers)
    expect(pages.map((page) => page.length)).toEqual([10, 10, 5])
    expect(ids).toEqual(expected)
    expect(count).toBe(25)
  })

  it('con justo 10 ofertas no ofrece otra página', async () => {
    const { headers } = await loginAs('CANDIDATE')
    await createJobs(Array.from({ length: 10 }, () => ({})))
    const res = await getFeed(headers)
    expect(res.body.items).toHaveLength(10)
    expect(res.body.nextCursor).toBeNull()
  })

  it.each([
    [
      'desliza la última',
      async (id: string, candidateId: string) => {
        await testPrisma.jobSwipe.create({
          data: { candidateId, jobOfferId: id, direction: 'LEFT' },
        })
      },
    ],
    [
      'la empresa elimina la última',
      async (id: string) => {
        await testPrisma.jobOffer.delete({ where: { id } })
      },
    ],
    [
      'la empresa pausa la última',
      async (id: string) => {
        await testPrisma.jobOffer.update({ where: { id }, data: { status: 'PAUSED' } })
      },
    ],
  ])('no repite ni salta si entre dos páginas %s y se publica otra', async (_case, act) => {
    const { headers, profileId } = await loginAs('CANDIDATE')
    const jobs = await createJobs(Array.from({ length: 15 }, () => ({ publishedAt: day(1) })))
    const first = (await getFeed(headers)).body
    await act(first.items[9].id, profileId)
    await createJobs([{ publishedAt: day(2) }])
    const second = (await getFeed(headers, { cursor: first.nextCursor })).body
    expect(second.nextCursor).toBeNull()
    expect(second.items).toHaveLength(5)
    const seen = [...first.items, ...second.items].map((job: { id: string }) => job.id)
    expect(seen.sort()).toEqual(jobs.map((job) => job.id).sort())
  })

  const encode = (value: string) => Buffer.from(value).toString('base64url')
  const ID = '2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69'

  it.each([
    ['vacío', ''],
    ['que no es base64', '%%%'],
    ['sin JSON', encode('hola')],
    ['con otra forma', encode('{"id":1}')],
    ['con una fecha inválida', encode(JSON.stringify(['ayer', ID]))],
    ['con el año 0', encode(JSON.stringify(['0000-01-01T00:00:00.000Z', ID]))],
    ['con un id inválido', encode(JSON.stringify(['2026-01-01T00:00:00.000Z', '1']))],
  ])('un cursor %s da 400', async (_case, cursor) => {
    const { headers } = await loginAs('CANDIDATE')
    const res = await getFeed(headers, { cursor })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ path: 'cursor' }],
    })
  })
})

describe('filtros', () => {
  const clp = (salaryMin: number | null, salaryMax: number | null): JobChanges => ({
    salaryMin,
    salaryMax,
    salaryCurrency: 'CLP',
  })
  const modality = (value: Modality): JobChanges => ({ modality: value })
  const inComuna = (comunaCode: string | null): JobChanges => ({ modality: 'HYBRID', comunaCode })
  const A_MILLION = { salaryFrom: 1_000_000, salaryCurrency: 'CLP' }

  it.each<[string, object, JobChanges[], JobChanges[]]>([
    [
      'una modalidad',
      { modality: 'HYBRID' },
      [modality('HYBRID')],
      [modality('REMOTE'), modality('ONSITE')],
    ],
    [
      'varias modalidades',
      { modality: ['HYBRID', 'REMOTE'] },
      [modality('HYBRID'), modality('REMOTE')],
      [modality('ONSITE')],
    ],
    ['categoría', { category: 'Salud' }, [{ category: 'Salud' }], [{ category: 'Educación' }]],
    [
      'sueldo desde',
      A_MILLION,
      [clp(800_000, 1_000_000), clp(1_000_000, null), clp(null, 1_500_000)],
      [
        clp(800_000, 999_999),
        clp(999_999, null),
        clp(null, null),
        { salaryMin: 2_000_000, salaryMax: 3_000_000, salaryCurrency: 'USD' },
      ],
    ],
    [
      'moneda en minúsculas',
      { ...A_MILLION, salaryCurrency: 'clp' },
      [clp(1_000_000, null)],
      [clp(900_000, null)],
    ],
    ['moneda sola, que no filtra', { salaryCurrency: 'USD' }, [clp(1, 2), {}], []],
    [
      'solo con sueldo',
      { withSalary: true },
      [clp(500_000, null), clp(null, 500_000), clp(500_000, 600_000)],
      [{}],
    ],
    ['con o sin sueldo', { withSalary: false }, [clp(500_000, null), {}], []],
    [
      'fecha de publicación',
      { publishedAfter: day(5).toISOString() },
      [{ publishedAt: day(5) }, { publishedAt: day(6) }],
      [{ publishedAt: new Date(day(5).getTime() - 1) }],
    ],
    [
      'distancia de 25 km desde Rancagua',
      { distanceKm: 25, comunaCode: '06101' },
      [
        inComuna('06101'),
        inComuna('06106'),
        { ...inComuna('06106'), modality: 'ONSITE' },
        { modality: 'REMOTE', comunaCode: null },
        { modality: 'REMOTE', comunaCode: '13101' },
      ],
      [
        inComuna('06115'),
        inComuna('13101'),
        inComuna(null),
        { ...inComuna(null), modality: 'ONSITE' },
      ],
    ],
    [
      'distancia de 5 km, que incluye la propia comuna',
      { distanceKm: 5, comunaCode: '06101' },
      [inComuna('06101')],
      [inComuna('06106')],
    ],
    [
      'comuna sola, que no filtra',
      { comunaCode: '06101' },
      [inComuna('06101'), inComuna('13101'), inComuna(null)],
      [],
    ],
    [
      'jornada',
      { workSchedule: 'Parcial' },
      [{ workSchedule: 'Parcial' }],
      [{ workSchedule: 'Completa' }, { workSchedule: null }],
    ],
    [
      'contrato',
      { contractType: 'Plazo fijo' },
      [{ contractType: 'Plazo fijo' }],
      [{ contractType: 'Indefinido' }],
    ],
    [
      'experiencia',
      { experienceLevel: '1 a 3 años' },
      [{ experienceLevel: '1 a 3 años' }],
      [{ experienceLevel: '3 a 5 años' }, { experienceLevel: null }],
    ],
    [
      'estudios, o sin pedirlos',
      { educationLevel: 'Técnicos' },
      [{ educationLevel: 'Técnicos' }, { educationLevel: null }],
      [{ educationLevel: 'Universitarios' }],
    ],
    [
      'otro idioma',
      { language: 'Inglés' },
      [{ language: 'Inglés' }],
      [{ language: 'Portugués' }, { language: null }],
    ],
    ['que no piden idioma', { language: 'NONE' }, [{ language: null }], [{ language: 'Inglés' }]],
    ['inclusión laboral', { inclusive: true }, [{ isInclusive: true }], [{ isInclusive: false }]],
    [
      'con o sin inclusión laboral',
      { inclusive: false },
      [{ isInclusive: true }, { isInclusive: false }],
      [],
    ],
    [
      'todos a la vez',
      {
        modality: ['HYBRID', 'REMOTE'],
        category: 'Salud',
        ...A_MILLION,
        withSalary: true,
        publishedAfter: day(5).toISOString(),
      },
      [{ ...clp(null, 1_000_000), category: 'Salud', publishedAt: day(6) }],
      [
        { ...clp(null, 1_000_000), category: 'Salud', publishedAt: day(6), modality: 'ONSITE' },
        { ...clp(null, 1_000_000), category: 'Educación', publishedAt: day(6) },
        { ...clp(900_000, null), category: 'Salud', publishedAt: day(6) },
        { ...clp(null, 1_000_000), category: 'Salud', publishedAt: day(4) },
      ],
    ],
  ])('%s', async (_case, query, included, excluded) => {
    const { headers } = await loginAs('CANDIDATE')
    const jobs = await createJobs([...included, ...excluded])
    const expected = jobs.slice(0, included.length).map((job) => job.id)
    const { ids, count } = await walkFeed(headers, query)
    expect(ids.sort()).toEqual(expected.sort())
    expect(count).toBe(expected.length)
  })

  it('se mantienen al pasar de página, y el contador da el total', async () => {
    const me = await loginAs('CANDIDATE')
    const match = { ...clp(null, 1_000_000), category: 'Salud', publishedAt: day(20) }
    const older = { ...match, publishedAt: day(10) }
    const included = await createJobs([...Array.from({ length: 11 }, () => match), older])
    // Todas caen después del primer corte: solo las descarta lo que conserve la segunda página.
    const [, , , , , , swiped] = await createJobs([
      { ...older, modality: 'ONSITE' },
      { ...older, category: 'Educación' },
      { ...older, salaryMax: 999_999 },
      { ...older, salaryCurrency: 'USD' },
      { ...older, publishedAt: day(4) },
      { ...older, ...NO_SALARY },
      older,
      { ...older, status: 'PAUSED' },
      { ...older, status: 'CLOSED' },
      { ...older, deletedAt: new Date() },
    ])
    await testPrisma.jobSwipe.create({
      data: { candidateId: me.profileId, jobOfferId: swiped!.id, direction: 'LEFT' },
    })

    const filtered = await walkFeed(me.headers, {
      modality: ['HYBRID', 'REMOTE'],
      category: 'Salud',
      ...A_MILLION,
      publishedAfter: day(5).toISOString(),
    })
    expect(filtered.ids.sort()).toEqual(included.map((job) => job.id).sort())
    expect(filtered.count).toBe(12)

    // Aparte, porque pedir un monto ya descarta las que no publican sueldo.
    const withSalary = await walkFeed(me.headers, { withSalary: true })
    expect(withSalary.ids).toHaveLength(17)
    expect(withSalary.count).toBe(17)
  })
})

describe('ocultar mi empresa actual', () => {
  const HIDE = { hideCurrentEmployer: true }

  function addExperience(candidateId: string, company: string, endDate: Date | null = null) {
    return testPrisma.candidateExperience.create({
      data: { candidateId, company, position: 'Analista', startDate: day(1), endDate },
    })
  }

  it('compara sin tildes, mayúsculas ni espacios de más, con el nombre que lleva la oferta', async () => {
    const { headers, profileId } = await loginAs('CANDIDATE')
    await addExperience(profileId, '  compañia   ANDINA ')
    await addExperience(profileId, 'Café Sur')
    const [, , , similar, other] = await createJobs([
      { companyName: 'Compañía Andina' },
      { companyName: 'COMPAN\u0303IA  andina' },
      { companyName: 'CAFE SUR' },
      { companyName: 'Compañía Andina Sur' },
      { companyName: 'Acme' },
    ])
    const { ids, count } = await walkFeed(headers, HIDE)
    expect(ids.sort()).toEqual([similar!.id, other!.id].sort())
    expect(count).toBe(2)
    expect((await walkFeed(headers, { hideCurrentEmployer: false })).count).toBe(5)
  })

  it('no filtra por un trabajo terminado ni por el de otra persona', async () => {
    const { headers, profileId } = await loginAs('CANDIDATE')
    const other = await loginAs('CANDIDATE')
    await addExperience(profileId, 'Acme', day(2))
    await addExperience(other.profileId, 'Acme')
    const [job] = await createJobs([{ companyName: 'Acme' }])
    expect(await walkFeed(headers, HIDE)).toMatchObject({ ids: [job!.id], count: 1 })
  })

  it('no filtra si la cuenta no tiene perfil', async () => {
    const { headers } = await loginWithoutProfile()
    const [job] = await createJobs([{}])
    expect(await walkFeed(headers, HIDE)).toMatchObject({ ids: [job!.id], count: 1 })
  })

  it('no filtra si ninguna oferta es de la empresa actual', async () => {
    const { headers, profileId } = await loginAs('CANDIDATE')
    await addExperience(profileId, 'Otra empresa')
    const [job] = await createJobs([{}])
    expect(await walkFeed(headers, HIDE)).toMatchObject({ ids: [job!.id], count: 1 })
  })

  it('se combina con los demás filtros y se mantiene al pasar de página', async () => {
    const { headers, profileId } = await loginAs('CANDIDATE')
    await addExperience(profileId, 'Acmé')
    const match: JobChanges = {
      companyName: 'Otra',
      modality: 'HYBRID',
      comunaCode: '06101',
      workSchedule: 'Parcial',
      contractType: 'Plazo fijo',
      experienceLevel: '1 a 3 años',
      educationLevel: null,
      language: 'Inglés',
      isInclusive: true,
      publishedAt: day(20),
    }
    const older = { ...match, publishedAt: day(10) }
    const included = await createJobs([...Array.from({ length: 11 }, () => match), older])
    // Todas caen en la segunda página.
    await createJobs([
      { ...older, companyName: 'ACME' },
      { ...older, comunaCode: '13101' },
      { ...older, workSchedule: 'Completa' },
      { ...older, contractType: 'Indefinido' },
      { ...older, experienceLevel: null },
      { ...older, educationLevel: 'Universitarios' },
      { ...older, language: null },
      { ...older, isInclusive: false },
    ])
    const { pages, ids, count } = await walkFeed(headers, {
      ...HIDE,
      distanceKm: 25,
      comunaCode: '06101',
      workSchedule: 'Parcial',
      contractType: 'Plazo fijo',
      experienceLevel: '1 a 3 años',
      educationLevel: 'Técnicos',
      language: 'Inglés',
      inclusive: true,
    })
    expect(pages.map((page) => page.length)).toEqual([10, 2])
    expect(ids.sort()).toEqual(included.map((job) => job.id).sort())
    expect(count).toBe(12)
  })
})

describe.each([
  ['GET /feed/jobs', FEED],
  ['GET /feed/jobs/count', `${FEED}/count`],
])('%s: permisos y validación', (_name, url) => {
  it('sin sesión da 401', async () => {
    const res = await request(app).get(url)
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHENTICATED')
  })

  it('una empresa recibe 403', async () => {
    const { headers } = await loginAs('EMPLOYER')
    const res = await request(app).get(url).set(headers)
    expect(res.status).toBe(403)
    expect(res.body.error.code).toBe('FORBIDDEN')
  })

  it.each([
    ['modality.0', { modality: 'MARS' }],
    ['category', { category: 'Tecnología' }],
    ['salaryFrom', { salaryFrom: '900.000', salaryCurrency: 'CLP' }],
    ['salaryCurrency', { salaryFrom: 900_000 }],
    ['withSalary', { withSalary: 'quizás' }],
    ['publishedAfter', { publishedAfter: 'ayer' }],
    ['distanceKm', { distanceKm: 30, comunaCode: '06101' }],
    ['comunaCode', { distanceKm: 25, comunaCode: '99999' }],
    ['comunaCode', { distanceKm: 25 }],
    ['workSchedule', { workSchedule: 'Nocturna' }],
    ['contractType', { contractType: 'Eterno' }],
    ['experienceLevel', { experienceLevel: 'Mucha' }],
    ['educationLevel', { educationLevel: 'Doctorado' }],
    ['language', { language: 'Klingon' }],
    ['inclusive', { inclusive: 'quizás' }],
    ['hideCurrentEmployer', { hideCurrentEmployer: 'quizás' }],
  ])('un valor inválido en %s da 400', async (path, query) => {
    const { headers } = await loginAs('CANDIDATE')
    const res = await request(app).get(url).query(query).set(headers)
    expect(res.status).toBe(400)
    expect(res.body.error).toMatchObject({ code: 'VALIDATION_ERROR', details: [{ path }] })
  })
})
