import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { ApplicationStatus, ImageShape, ReviewDecision } from '@swipzen/shared/common'
import argon2 from 'argon2'
import { env } from '../../src/config/env'
import type { Prisma } from '../../src/generated/prisma/client'
import { prisma } from '../../src/lib/prisma'
import { saveUpload } from '../../src/storage'

type WithId<T> = T & { id: string }

type DemoEmployer = {
  id: string
  email: string
  profile: WithId<Prisma.EmployerProfileCreateWithoutUserInput>
  image: { fileName: string; shape: ImageShape }
  offers: WithId<Omit<Prisma.JobOfferUncheckedCreateWithoutEmployerInput, 'companyName'>>[]
}

type DemoApplication = {
  id: string
  jobOfferId: string
  status: ApplicationStatus
  submittedAt: Date
  review?: { decision: ReviewDecision; decidedAt: Date }
  coverLetter: string
  // Posiciones de las preguntas que respondió con No; las demás van con Sí.
  answeredNo: number[]
}

type DemoCandidate = {
  id: string
  email: string
  profile: WithId<Prisma.CandidateProfileCreateWithoutUserInput>
  applications: DemoApplication[]
}

const PASSWORD = 'Demo1234!'

// Fijo, para que otra corrida encuentre la misma fila, y con forma de v4 porque z.uuid() la exige.
function demoId(n: number): string {
  return `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
}

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000)
}

const EMPLOYERS: DemoEmployer[] = [
  {
    id: demoId(11),
    email: 'empresa1@example.com',
    profile: {
      id: demoId(21),
      companyName: 'Nube Canela Software',
      description:
        'Hacemos sistemas de reservas y pagos para hoteles pequeños. Somos 18 personas entre Rancagua y Santiago.',
      city: 'Rancagua',
      country: 'Chile',
      contactEmail: 'seleccion.nubecanela@example.com',
      phone: '+56 9 0000 0004',
      website: 'https://nubecanela.example.com',
    },
    image: { fileName: 'empresa-cuadrada.jpg', shape: 'SQUARE' },
    offers: [
      {
        id: demoId(101),
        status: 'ACTIVE',
        publishedAt: daysAgo(9),
        title: 'Desarrolladora o desarrollador full stack',
        location: 'Rancagua',
        comunaCode: '06101',
        modality: 'HYBRID',
        contractType: 'Indefinido',
        workSchedule: 'Completa',
        experienceLevel: '1 a 3 años',
        educationLevel: 'Técnicos',
        language: 'Inglés',
        category: 'Tecnología y datos',
        salaryMin: 1_500_000,
        salaryMax: 2_000_000,
        salaryCurrency: 'CLP',
        summary:
          'Vas a trabajar en el motor de reservas que usan más de cien hoteles, desde la base de datos hasta la pantalla.',
        sectionExperience: 'Dos años o más con TypeScript en proyectos en producción.',
        sectionProfile:
          'Te gusta conversar los problemas antes de programar y dejas el código más claro de como lo encontraste.',
        sectionResponsibilities:
          'Desarrollar funciones nuevas, escribir sus pruebas y participar en las revisiones de código.',
        sectionBenefits:
          'Seguro complementario, cinco días extra de vacaciones y presupuesto anual para cursos.',
        questions: {
          create: [
            { position: 1, text: '¿Tienes al menos dos años de experiencia con TypeScript?' },
            { position: 2, text: '¿Puedes ir a la oficina de Rancagua dos días por semana?' },
            { position: 3, text: '¿Has trabajado con PostgreSQL?', isRequired: false },
          ],
        },
      },
      {
        id: demoId(102),
        status: 'PAUSED',
        publishedAt: daysAgo(30),
        title: 'Desarrolladora o desarrollador frontend',
        location: 'Remoto en Chile',
        modality: 'REMOTE',
        contractType: 'Indefinido',
        workSchedule: 'Completa',
        experienceLevel: '1 a 3 años',
        category: 'Tecnología y datos',
        salaryMin: 1_300_000,
        salaryMax: 1_700_000,
        salaryCurrency: 'CLP',
        summary:
          'Buscamos a alguien que mejore la web donde reservan los huéspedes, sobre todo en el celular.',
        sectionExperience: 'Un año con Vue, React o similar.',
        sectionProfile: 'Cuidas los detalles de la interfaz y piensas en la accesibilidad.',
        sectionResponsibilities:
          'Construir componentes, bajar los tiempos de carga y afinar cada entrega con diseño.',
        sectionBenefits: 'Horario flexible y equipo de trabajo a cargo de la empresa.',
        questions: {
          create: [
            { position: 1, text: '¿Has trabajado con Vue o React en producción?' },
            { position: 2, text: '¿Tienes un portafolio que podamos ver?', isRequired: false },
          ],
        },
      },
      {
        id: demoId(103),
        status: 'DRAFT',
        title: 'Analista de calidad de software',
        location: 'Santiago',
        comunaCode: '13101',
        modality: 'HYBRID',
        contractType: 'Plazo fijo',
        workSchedule: 'Completa',
        experienceLevel: '1 a 3 años',
        educationLevel: 'Técnicos',
        category: 'Tecnología y datos',
        summary: 'Tu trabajo será encontrar los errores antes que los hoteles.',
        sectionExperience: 'Un año probando aplicaciones web, a mano o con pruebas automatizadas.',
        sectionProfile: 'Orden para documentar y paciencia para reproducir fallas raras.',
        sectionResponsibilities:
          'Preparar casos de prueba, reportar fallas y automatizar las que más se repiten.',
        questions: {
          create: [
            { position: 1, text: '¿Has escrito pruebas automatizadas?' },
            { position: 2, text: '¿Podrías empezar dentro de un mes?', isRequired: false },
          ],
        },
      },
    ],
  },
  {
    id: demoId(12),
    email: 'empresa2@example.com',
    // Sin contactEmail, para probar el Match de una empresa que no lo llenó.
    profile: {
      id: demoId(22),
      companyName: 'Logística Dos Faroles',
      description:
        'Guardamos y repartimos pedidos de tiendas en línea en la zona central. Tenemos dos bodegas y un equipo de 60 personas.',
      city: 'Santiago',
      country: 'Chile',
      phone: '+56 9 0000 0005',
    },
    image: { fileName: 'empresa-horizontal.jpg', shape: 'WIDE' },
    offers: [
      {
        id: demoId(201),
        status: 'ACTIVE',
        publishedAt: daysAgo(3),
        title: 'Supervisora o supervisor de bodega',
        location: 'Quilicura, Santiago',
        comunaCode: '13125',
        modality: 'ONSITE',
        contractType: 'Indefinido',
        workSchedule: 'Completa',
        experienceLevel: '3 a 5 años',
        educationLevel: 'Media completa',
        isInclusive: true,
        category: 'Logística y transporte',
        summary:
          'Coordinarás el turno de mañana de nuestra bodega principal, con un equipo de doce personas.',
        sectionExperience:
          'Tres años en bodegas o centros de distribución, al menos uno a cargo de personas.',
        sectionProfile: 'Sabes priorizar cuando todo es urgente y tratas bien a tu equipo.',
        sectionResponsibilities:
          'Organizar el turno, controlar el inventario y cumplir los horarios de despacho.',
        questions: {
          create: [
            { position: 1, text: '¿Puedes entrar a las 7:00 de lunes a viernes?' },
            { position: 2, text: '¿Tienes licencia de conducir clase B?', isRequired: false },
          ],
        },
      },
      {
        id: demoId(202),
        status: 'PAUSED',
        publishedAt: daysAgo(25),
        title: 'Analista de sistemas',
        location: 'Santiago',
        comunaCode: '13101',
        modality: 'HYBRID',
        contractType: 'Indefinido',
        workSchedule: 'Completa',
        experienceLevel: '1 a 3 años',
        educationLevel: 'Universitarios',
        category: 'Tecnología y datos',
        salaryMin: 1_400_000,
        salaryMax: 1_800_000,
        salaryCurrency: 'CLP',
        summary:
          'Hoy controlamos los despachos en planillas y queremos un sistema propio. Necesitamos a alguien que lidere ese cambio.',
        sectionExperience: 'Dos años levantando requisitos o desarrollando sistemas internos.',
        sectionProfile: 'Explicas lo técnico en simple y escuchas a quien usa el sistema.',
        sectionResponsibilities:
          'Conversar con cada área, ordenar las prioridades y acompañar la puesta en marcha.',
        sectionBenefits: 'Dos días de teletrabajo y almuerzo en la oficina.',
        questions: {
          create: [
            { position: 1, text: '¿Has levantado requisitos con personas que no son técnicas?' },
            { position: 2, text: '¿Puedes visitar la bodega de San Bernardo una vez al mes?' },
            {
              position: 3,
              text: '¿Conoces algún sistema de gestión de bodegas?',
              isRequired: false,
            },
          ],
        },
      },
      {
        id: demoId(203),
        status: 'DRAFT',
        title: 'Ejecutiva o ejecutivo de atención a clientes',
        location: 'Santiago',
        comunaCode: '13101',
        modality: 'ONSITE',
        contractType: 'Indefinido',
        workSchedule: 'Parcial',
        experienceLevel: 'Sin experiencia',
        educationLevel: 'Media completa',
        category: 'Atención al cliente',
        salaryMin: 450_000,
        salaryCurrency: 'CLP',
        summary: 'Resolverás las dudas de las tiendas sobre sus despachos, por teléfono y correo.',
        sectionExperience: 'No pedimos experiencia previa: te enseñamos.',
        sectionProfile: 'Buena redacción, paciencia y ganas de resolver.',
        sectionResponsibilities:
          'Responder consultas, seguir los reclamos hasta cerrarlos y avisar a tiempo los atrasos.',
        questions: {
          create: [
            { position: 1, text: '¿Puedes trabajar por las tardes?' },
            { position: 2, text: '¿Has atendido clientes antes?', isRequired: false },
          ],
        },
      },
    ],
  },
]

const CANDIDATES: DemoCandidate[] = [
  {
    id: demoId(31),
    email: 'candidato1@example.com',
    profile: {
      id: demoId(41),
      firstName: 'Camila',
      lastName: 'Fuentes',
      phone: '+56 9 0000 0001',
      city: 'Rancagua',
      comunaCode: '06101',
      region: "O'Higgins",
      country: 'Chile',
      profession: 'Desarrolladora web',
      areaOfInterest: 'Tecnología y datos',
      skills: ['TypeScript', 'Vue', 'CSS', 'PostgreSQL'],
      bio: 'Hago interfaces desde 2020 y me importa que funcionen bien en celulares modestos.',
      experiences: {
        create: [
          {
            company: 'Tienda Mil Hojas',
            position: 'Desarrolladora frontend',
            startDate: new Date('2022-03-01'),
            description:
              'Mantengo la tienda en línea y pasé el control de stock de planillas a la web.',
          },
          {
            company: 'Agencia Puerto Papel',
            position: 'Desarrolladora web junior',
            startDate: new Date('2020-01-06'),
            endDate: new Date('2022-02-25'),
            description: 'Sitios para clientes pequeños, desde la maqueta hasta la publicación.',
          },
        ],
      },
      educations: {
        create: [
          {
            institution: 'Instituto Valle Claro',
            degree: 'Ingeniería en Informática',
            startDate: new Date('2016-03-01'),
            endDate: new Date('2019-12-20'),
          },
        ],
      },
    },
    applications: [
      {
        id: demoId(301),
        jobOfferId: demoId(102),
        status: 'ACCEPTED',
        submittedAt: daysAgo(20),
        review: { decision: 'ACCEPT', decidedAt: daysAgo(12) },
        coverLetter:
          'Trabajo con Vue hace cuatro años y me gustó que el foco esté en el celular. Les puedo mostrar cómo bajé a la mitad el tiempo de carga de una tienda.',
        answeredNo: [],
      },
      {
        id: demoId(302),
        jobOfferId: demoId(202),
        status: 'MATCH',
        submittedAt: daysAgo(21),
        review: { decision: 'ACCEPT', decidedAt: daysAgo(15) },
        coverLetter:
          'En mi trabajo reemplacé las planillas de stock por un sistema, y sé cuánto le cuesta ese cambio a la gente. Me encantaría ayudarles con el suyo.',
        answeredNo: [3],
      },
    ],
  },
  {
    id: demoId(32),
    email: 'candidato2@example.com',
    profile: {
      id: demoId(42),
      firstName: 'Matías',
      lastName: 'Ibáñez',
      phone: '+56 9 0000 0002',
      city: 'Santiago',
      comunaCode: '13101',
      region: 'Metropolitana',
      country: 'Chile',
      profession: 'Técnico en programación',
      areaOfInterest: 'Tecnología y datos',
      skills: ['Node.js', 'SQL', 'Python'],
      bio: 'Llevo tres años entre soporte y desarrollo interno. Busco un equipo donde seguir aprendiendo.',
      experiences: {
        create: [
          {
            company: 'Ferretería El Perno Azul',
            position: 'Encargado de sistemas',
            startDate: new Date('2023-04-03'),
            description: 'Programo los reportes de ventas y doy soporte a tres locales.',
          },
        ],
      },
      educations: {
        create: [
          {
            institution: 'Centro de Formación Los Boldos',
            degree: 'Técnico de Nivel Superior en Programación',
            startDate: new Date('2020-03-02'),
            endDate: new Date('2022-12-16'),
          },
        ],
      },
    },
    applications: [
      {
        id: demoId(303),
        jobOfferId: demoId(101),
        status: 'PENDING',
        submittedAt: daysAgo(4),
        coverLetter:
          'Vengo de mantener sistemas internos y quiero pasar a un producto que use gente de afuera de la empresa.',
        answeredNo: [1],
      },
      {
        id: demoId(304),
        jobOfferId: demoId(202),
        status: 'REJECTED',
        submittedAt: daysAgo(19),
        review: { decision: 'REJECT', decidedAt: daysAgo(15) },
        coverLetter:
          'Conozco de cerca los problemas de inventario: los veo todos los días en la ferretería.',
        answeredNo: [1, 3],
      },
    ],
  },
  {
    id: demoId(33),
    email: 'candidato3@example.com',
    profile: {
      id: demoId(43),
      firstName: 'Antonia',
      lastName: 'Núñez',
      phone: '+56 9 0000 0003',
      city: 'Talca',
      comunaCode: '07101',
      region: 'Maule',
      country: 'Chile',
      profession: 'Ingeniera civil en computación',
      areaOfInterest: 'Tecnología y datos',
      skills: ['Java', 'TypeScript', 'Docker'],
      bio: 'Me titulé hace poco. Me gusta automatizar tareas repetidas y dejar todo documentado.',
      experiences: {
        create: [
          {
            company: 'Cooperativa Río Manso',
            position: 'Práctica profesional',
            startDate: new Date('2025-01-06'),
            endDate: new Date('2025-03-28'),
            description: 'Automaticé la carga de los datos de los socios.',
          },
        ],
      },
      educations: {
        create: [
          {
            institution: 'Universidad del Valle Sereno',
            degree: 'Ingeniería Civil en Computación',
            startDate: new Date('2019-03-04'),
            endDate: new Date('2025-12-19'),
          },
        ],
      },
    },
    applications: [
      {
        id: demoId(305),
        jobOfferId: demoId(101),
        status: 'PENDING',
        submittedAt: daysAgo(2),
        coverLetter:
          'Tengo poca experiencia, pero en mi práctica ya automaticé un proceso real. Aprendo rápido y puedo viajar a Rancagua.',
        answeredNo: [1, 3],
      },
      {
        id: demoId(306),
        jobOfferId: demoId(102),
        status: 'WITHDRAWN',
        submittedAt: daysAgo(18),
        coverLetter: 'Quiero partir mi carrera en un equipo remoto que revise bien el código.',
        answeredNo: [1, 2],
      },
    ],
  },
]

async function uploadImage(
  ownerUserId: string,
  employerId: string,
  { fileName, shape }: DemoEmployer['image'],
): Promise<void> {
  const file = await saveUpload({
    ownerUserId,
    kind: 'COMPANY_IMAGE',
    buffer: await readFile(path.join(import.meta.dirname, fileName)),
    mime: 'image/jpeg',
    originalName: fileName,
  })
  await prisma.employerProfile.update({
    where: { id: employerId },
    data: { imageFileId: file.id, imageShape: shape },
  })
}

async function seedEmployer(
  { id, email, profile, image, offers }: DemoEmployer,
  passwordHash: string,
): Promise<void> {
  await prisma.user.upsert({
    where: { id },
    update: {},
    create: { id, email, passwordHash, role: 'EMPLOYER', employerProfile: { create: profile } },
  })
  const { imageFileId } = await prisma.employerProfile.findUniqueOrThrow({
    where: { id: profile.id },
  })
  if (!imageFileId) await uploadImage(id, profile.id, image)
  for (const offer of offers) {
    // Las preguntas nacen con su oferta: si después se reemplazan a mano, no chocan al repetir.
    await prisma.jobOffer.upsert({
      where: { id: offer.id },
      update: {},
      create: { ...offer, employerId: profile.id, companyName: profile.companyName },
    })
  }
}

async function uploadCv(
  ownerUserId: string,
  { id: candidateId, firstName, lastName }: DemoCandidate['profile'],
) {
  const file = await saveUpload({
    ownerUserId,
    kind: 'CV',
    buffer: await readFile(path.join(import.meta.dirname, 'cv-demo.pdf')),
    mime: 'application/pdf',
    originalName: `CV ${firstName} ${lastName}.pdf`,
  })
  return prisma.resume.create({ data: { candidateId, fileId: file.id, isCurrent: true } })
}

async function seedApplication(
  candidateId: string,
  resumeId: string,
  { jobOfferId, review, answeredNo, ...application }: DemoApplication,
): Promise<void> {
  const pair = { candidateId, jobOfferId }
  await prisma.jobSwipe.upsert({
    where: { candidateId_jobOfferId: pair },
    update: {},
    create: { ...pair, direction: 'RIGHT' },
  })
  const { employerId, questions } = await prisma.jobOffer.findUniqueOrThrow({
    where: { id: jobOfferId },
    include: { questions: true },
  })
  // Prisma escribe la postulación y su match en una sola transacción, como exige D-001.
  await prisma.application.upsert({
    where: { candidateId_jobOfferId: pair },
    update: {},
    create: {
      ...application,
      ...pair,
      resumeId,
      decidedAt: review?.decidedAt,
      answers: {
        create: questions.map(({ id, text, position }) => ({
          questionId: id,
          questionText: text,
          answer: !answeredNo.includes(position),
        })),
      },
      review: review && { create: { employerId, decision: review.decision } },
      match: application.status === 'MATCH' ? { create: { ...pair, employerId } } : undefined,
    },
  })
}

async function seedCandidate(
  { id, email, profile, applications }: DemoCandidate,
  passwordHash: string,
): Promise<void> {
  await prisma.user.upsert({
    where: { id },
    update: {},
    create: { id, email, passwordHash, role: 'CANDIDATE', candidateProfile: { create: profile } },
  })
  const resume =
    (await prisma.resume.findFirst({ where: { candidateId: profile.id, isCurrent: true } })) ??
    (await uploadCv(id, profile))
  for (const application of applications) {
    await seedApplication(profile.id, resume.id, application)
  }
}

export async function seedDemo(): Promise<void> {
  // La contraseña está publicada en el repo.
  if (env.nodeEnv === 'production') throw new Error('El seed es solo para desarrollo')
  const passwordHash = await argon2.hash(PASSWORD)
  for (const employer of EMPLOYERS) await seedEmployer(employer, passwordHash)
  for (const candidate of CANDIDATES) await seedCandidate(candidate, passwordHash)
}
