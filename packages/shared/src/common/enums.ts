import { z } from 'zod'

export const ROLES = ['CANDIDATE', 'EMPLOYER'] as const
export const RoleSchema = z.enum(ROLES)
export type Role = z.infer<typeof RoleSchema>

export const APPLICATION_STATUSES = [
  'PENDING',
  'REJECTED',
  'ACCEPTED',
  'WITHDRAWN',
  'MATCH',
] as const
export const ApplicationStatusSchema = z.enum(APPLICATION_STATUSES)
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>

export const JOB_STATUSES = ['DRAFT', 'ACTIVE', 'PAUSED', 'CLOSED'] as const
export const JobStatusSchema = z.enum(JOB_STATUSES)
export type JobStatus = z.infer<typeof JobStatusSchema>

export const MODALITIES = ['ONSITE', 'HYBRID', 'REMOTE'] as const
export const ModalitySchema = z.enum(MODALITIES)
export type Modality = z.infer<typeof ModalitySchema>

// Las listas en español se guardan y se muestran tal cual (D-025, D-028).
export const JOB_CATEGORIES = [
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
] as const
export const JobCategorySchema = z.enum(JOB_CATEGORIES, 'Elige una categoría de la lista.')
export type JobCategory = z.infer<typeof JobCategorySchema>

export const CONTRACT_TYPES = [
  'Indefinido',
  'Plazo fijo',
  'Por obra o faena',
  'Honorarios',
  'Práctica',
] as const
export const ContractTypeSchema = z.enum(CONTRACT_TYPES, 'Elige un tipo de contrato.')
export type ContractType = z.infer<typeof ContractTypeSchema>

export const WORK_SCHEDULES = ['Completa', 'Parcial', 'Por turnos', 'Fin de semana'] as const
export const WorkScheduleSchema = z.enum(WORK_SCHEDULES, 'Elige una jornada.')
export type WorkSchedule = z.infer<typeof WorkScheduleSchema>

export const EXPERIENCE_LEVELS = [
  'Sin experiencia',
  '1 a 3 años',
  '3 a 5 años',
  'Más de 5 años',
] as const
export const ExperienceLevelSchema = z.enum(EXPERIENCE_LEVELS, 'Elige la experiencia que pides.')
export type ExperienceLevel = z.infer<typeof ExperienceLevelSchema>

export const EDUCATION_LEVELS = ['Media completa', 'Técnicos', 'Universitarios'] as const
export const EducationLevelSchema = z.enum(EDUCATION_LEVELS, 'Elige los estudios de la lista.')
export type EducationLevel = z.infer<typeof EducationLevelSchema>

export const LANGUAGES = ['Inglés', 'Portugués'] as const
export const LanguageSchema = z.enum(LANGUAGES, 'Elige un idioma de la lista.')
export type Language = z.infer<typeof LanguageSchema>

export const SWIPE_DIRECTIONS = ['LEFT', 'RIGHT'] as const
export const SwipeDirectionSchema = z.enum(SWIPE_DIRECTIONS)
export type SwipeDirection = z.infer<typeof SwipeDirectionSchema>

export const FILE_KINDS = ['CV', 'PHOTO', 'LOGO', 'COMPANY_IMAGE', 'JOB_IMAGE'] as const
export const FileKindSchema = z.enum(FILE_KINDS)
export type FileKind = z.infer<typeof FileKindSchema>

export const IMAGE_SHAPES = ['WIDE', 'SQUARE'] as const
export const ImageShapeSchema = z.enum(IMAGE_SHAPES)
export type ImageShape = z.infer<typeof ImageShapeSchema>

export const REVIEW_DECISIONS = ['ACCEPT', 'REJECT'] as const
export const ReviewDecisionSchema = z.enum(REVIEW_DECISIONS)
export type ReviewDecision = z.infer<typeof ReviewDecisionSchema>
