import { randomUUID } from 'node:crypto'
import { CandidateProfileSchema } from '@swipzen/shared/candidate'
import { CandidateForEmployerSchema } from '@swipzen/shared/common'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { testApp } from '../helpers/app'
import { loginAs } from '../helpers/auth'
import { testPrisma } from '../helpers/db'
import { loginWithoutProfile, raceOnProfiles, type AuthHeaders } from './helpers'

const app = testApp()

const form = {
  firstName: 'Camila',
  lastName: 'Rojas',
  phone: '+56 9 0000 0000',
  comunaCode: '06101',
  city: 'Rancagua',
  region: "O'Higgins",
  country: 'Chile',
  profession: 'Contadora',
  areaOfInterest: 'Administración y finanzas',
  skills: ['Excel', 'Conciliación bancaria'],
  bio: 'Cinco años llevando la contabilidad de pymes.',
}
const experience = {
  company: 'Acme',
  position: 'Analista',
  startDate: '2020-01-01',
  endDate: null,
  description: null,
}
const education = {
  institution: 'Universidad de Prueba',
  degree: 'Contador auditor',
  field: null,
  startDate: '2015-03-01',
  endDate: '2019-12-31',
}

function getMe(headers: AuthHeaders) {
  return request(app).get('/api/v1/candidates/me').set(headers)
}

function putMe(headers: AuthHeaders, body: object) {
  return request(app).put('/api/v1/candidates/me').set(headers).send(body)
}

async function loginWithPhotoAndLists() {
  const session = await loginAs('CANDIDATE')
  const photo = {
    ownerUserId: session.userId,
    kind: 'PHOTO',
    storageKey: randomUUID(),
    mime: 'image/png',
    size: 64,
    originalName: 'foto.png',
  } as const
  const { photoFileId } = await testPrisma.candidateProfile.update({
    where: { id: session.profileId },
    data: { photoFile: { create: photo } },
  })
  await request(app).post('/api/v1/candidates/me/experiences').set(session.headers).send(experience)
  await request(app).post('/api/v1/candidates/me/educations').set(session.headers).send(education)
  return { ...session, photoFileId }
}

describe.each([
  ['get', ''],
  ['put', ''],
  ['get', '/experiences'],
  ['post', '/experiences'],
  ['put', `/experiences/${randomUUID()}`],
  ['delete', `/experiences/${randomUUID()}`],
  ['get', '/educations'],
  ['post', '/educations'],
  ['put', `/educations/${randomUUID()}`],
  ['delete', `/educations/${randomUUID()}`],
] as const)('permiso de %s /candidates/me%s', (method, path) => {
  it('sin sesión da 401', async () => {
    const res = await request(app)[method](`/api/v1/candidates/me${path}`)
    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHENTICATED')
  })

  it('una empresa recibe 403', async () => {
    const { headers } = await loginAs('EMPLOYER')
    const res = await request(app)[method](`/api/v1/candidates/me${path}`).set(headers)
    expect(res.status).toBe(403)
    expect(res.body.error.code).toBe('FORBIDDEN')
  })
})

describe('GET /candidates/me', () => {
  it('devuelve el perfil propio con sus listas, sin el email de la cuenta', async () => {
    const { profileId, photoFileId, headers } = await loginWithPhotoAndLists()
    await loginWithPhotoAndLists()
    const res = await getMe(headers)
    expect(res.status).toBe(200)
    // El esquema es estricto: un campo de la cuenta que se cuele hace fallar el parse.
    CandidateProfileSchema.parse(res.body)
    expect(res.body).toMatchObject({ id: profileId, firstName: 'Ana', phone: null, photoFileId })
    expect(res.body.experiences).toEqual([{ id: expect.any(String), ...experience }])
    expect(res.body.educations).toEqual([{ id: expect.any(String), ...education }])
  })

  it('antes del primer PUT da 404', async () => {
    const { headers } = await loginWithoutProfile()
    const res = await getMe(headers)
    expect(res.status).toBe(404)
    expect(res.body.error).toEqual({ code: 'NOT_FOUND', message: 'Completa tu perfil.' })
  })
})

// Hoy ninguna ruta de empleador muestra candidatos: la vista estricta es lo que protege a las que vengan.
it('la vista que recibe la empresa rechaza la comuna', async () => {
  const { headers } = await loginAs('CANDIDATE')
  const { phone, comunaCode, ...visible } = (await putMe(headers, form)).body
  expect(phone).toBe(form.phone)
  expect(CandidateForEmployerSchema.safeParse(visible).success).toBe(true)
  expect(comunaCode).toBe('06101')
  expect(CandidateForEmployerSchema.safeParse({ ...visible, comunaCode }).success).toBe(false)
})

describe('PUT /candidates/me', () => {
  it('el primer PUT crea el perfil', async () => {
    const { headers } = await loginWithoutProfile()
    const res = await putMe(headers, form)
    expect(res.status).toBe(200)
    expect(CandidateProfileSchema.parse(res.body)).toEqual({
      id: expect.any(String),
      ...form,
      photoFileId: null,
      experiences: [],
      educations: [],
    })
    expect((await getMe(headers)).body).toEqual(res.body)
  })

  it('lo que no llega queda vacío', async () => {
    const { profileId, headers } = await loginAs('CANDIDATE')
    await putMe(headers, form)
    const res = await putMe(headers, { firstName: 'Camila', lastName: 'Rojas', city: '  ' })
    expect(res.status).toBe(200)
    expect(res.body).toEqual({
      id: profileId,
      firstName: 'Camila',
      lastName: 'Rojas',
      phone: null,
      comunaCode: null,
      city: null,
      region: null,
      country: null,
      profession: null,
      areaOfInterest: null,
      skills: [],
      bio: null,
      photoFileId: null,
      experiences: [],
      educations: [],
    })
    expect((await getMe(headers)).body).toEqual(res.body)
  })

  it('no toca la foto ni las listas e ignora los campos que no son del formulario', async () => {
    const other = await loginWithPhotoAndLists()
    const { userId, profileId, photoFileId, headers } = await loginWithPhotoAndLists()
    const { experiences, educations } = (await getMe(headers)).body
    const res = await putMe(headers, {
      ...form,
      id: other.profileId,
      userId: other.userId,
      photoFileId: other.photoFileId,
      experiences: [],
      educations: [],
    })
    expect(res.status).toBe(200)
    expect(experiences).toHaveLength(1)
    expect(educations).toHaveLength(1)
    expect(res.body).toEqual({ id: profileId, ...form, photoFileId, experiences, educations })
    const saved = await testPrisma.candidateProfile.findUnique({ where: { id: profileId } })
    expect(saved).toMatchObject({ userId, photoFileId })
  })

  it('dos primeros PUT a la vez dejan un solo perfil', async () => {
    const { userId, headers } = await loginWithoutProfile()
    const results = await raceOnProfiles([putMe(headers, form), putMe(headers, form)])
    expect(results.map((res) => res.status)).toEqual([200, 200])
    expect(await testPrisma.candidateProfile.count({ where: { userId } })).toBe(1)
  })

  it.each([
    ['el nombre ausente', 'firstName', { firstName: undefined }],
    ['un nombre de 81 caracteres', 'firstName', { firstName: 'a'.repeat(81) }],
    ['un apellido de espacios', 'lastName', { lastName: '   ' }],
    ['un teléfono con letras', 'phone', { phone: '9 0000 0000 anexo 2' }],
    ['una ciudad de 101 caracteres', 'city', { city: 'a'.repeat(101) }],
    ['una comuna que no existe', 'comunaCode', { comunaCode: '99999' }],
    ['una región de 101 caracteres', 'region', { region: 'a'.repeat(101) }],
    ['un país de 101 caracteres', 'country', { country: 'a'.repeat(101) }],
    ['una profesión de 121 caracteres', 'profession', { profession: 'a'.repeat(121) }],
    ['un área fuera de la lista', 'areaOfInterest', { areaOfInterest: 'Astrología' }],
    ['21 habilidades', 'skills', { skills: Array.from({ length: 21 }, (_, i) => `h${i}`) }],
    ['una habilidad vacía', 'skills.1', { skills: ['Excel', ' '] }],
    ['una habilidad de 41 caracteres', 'skills.0', { skills: ['a'.repeat(41)] }],
    ['una presentación de 2001 caracteres', 'bio', { bio: 'a'.repeat(2001) }],
    ['un carácter nulo en la presentación', 'bio', { bio: 'Hola\0' }],
  ])('da 400 con %s', async (_case, path, invalid) => {
    const { headers } = await loginAs('CANDIDATE')
    const res = await putMe(headers, { ...form, ...invalid })
    expect(res.status).toBe(400)
    expect(res.body.error.code).toBe('VALIDATION_ERROR')
    expect(res.body.error.details).toEqual([{ path, message: expect.any(String) }])
  })
})
