import { describe, expect, it } from 'vitest'
import {
  ContractTypeSchema,
  EducationLevelSchema,
  ExperienceLevelSchema,
  FileKindSchema,
  ImageShapeSchema,
  JobCategorySchema,
  LanguageSchema,
  WorkScheduleSchema,
} from '../src/common'

describe('JobCategorySchema (D-025)', () => {
  // Escrita a mano: cambiar un nombre deja sin categoría a las filas que ya lo guardaron.
  it('acepta exactamente la lista acordada', () => {
    expect(JobCategorySchema.options).toEqual([
      'Administración y finanzas',
      'Agricultura y agroindustria',
      'Atención al cliente',
      'Comercio y ventas',
      'Construcción',
      'Diseño y marketing',
      'Educación',
      'Gastronomía y turismo',
      'Logística y transporte',
      'Operaciones y producción',
      'Salud',
      'Tecnología y datos',
      'Otra',
    ])
  })

  it.each(['Tecnología', 'tecnología y datos', 'Atención a clientes', '', undefined])(
    'rechaza %j y pide elegir de la lista',
    (value) => {
      const result = JobCategorySchema.safeParse(value)
      expect(result.error?.issues.map(({ message }) => message)).toEqual([
        'Elige una categoría de la lista.',
      ])
    },
  )
})

// También escritas a mano, por lo mismo que las categorías.
describe.each([
  {
    list: 'ContractTypeSchema',
    schema: ContractTypeSchema,
    options: ['Indefinido', 'Plazo fijo', 'Por obra o faena', 'Honorarios', 'Práctica'],
    message: 'Elige un tipo de contrato.',
  },
  {
    list: 'WorkScheduleSchema',
    schema: WorkScheduleSchema,
    options: ['Completa', 'Parcial', 'Por turnos', 'Fin de semana'],
    message: 'Elige una jornada.',
  },
  {
    list: 'ExperienceLevelSchema',
    schema: ExperienceLevelSchema,
    options: ['Sin experiencia', '1 a 3 años', '3 a 5 años', 'Más de 5 años'],
    message: 'Elige la experiencia que pides.',
  },
  {
    list: 'EducationLevelSchema',
    schema: EducationLevelSchema,
    options: ['Media completa', 'Técnicos', 'Universitarios'],
    message: 'Elige los estudios de la lista.',
  },
  {
    list: 'LanguageSchema',
    schema: LanguageSchema,
    options: ['Inglés', 'Portugués'],
    message: 'Elige un idioma de la lista.',
  },
])('$list (D-028)', ({ schema, options, message }) => {
  it('acepta exactamente la lista acordada', () => {
    expect(schema.options).toEqual(options)
  })

  it.each([options[0]!.toLowerCase(), 'Otro', '', undefined])(
    'rechaza %j y pide elegir de la lista',
    (value) => {
      const result = schema.safeParse(value)
      expect(result.error?.issues.map((issue) => issue.message)).toEqual([message])
    },
  )
})

describe('imagen de la empresa (D-028)', () => {
  it('tiene dos formas', () => {
    expect(ImageShapeSchema.options).toEqual(['WIDE', 'SQUARE'])
  })

  it('es un tipo de archivo más', () => {
    expect(FileKindSchema.options).toEqual(['CV', 'PHOTO', 'LOGO', 'COMPANY_IMAGE', 'JOB_IMAGE'])
  })
})
