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

// Se guardan y se muestran tal cual (D-025).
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

export const SWIPE_DIRECTIONS = ['LEFT', 'RIGHT'] as const
export const SwipeDirectionSchema = z.enum(SWIPE_DIRECTIONS)
export type SwipeDirection = z.infer<typeof SwipeDirectionSchema>

export const FILE_KINDS = ['CV', 'PHOTO', 'LOGO', 'JOB_IMAGE'] as const
export const FileKindSchema = z.enum(FILE_KINDS)
export type FileKind = z.infer<typeof FileKindSchema>

export const REVIEW_DECISIONS = ['ACCEPT', 'REJECT'] as const
export const ReviewDecisionSchema = z.enum(REVIEW_DECISIONS)
export type ReviewDecision = z.infer<typeof ReviewDecisionSchema>
