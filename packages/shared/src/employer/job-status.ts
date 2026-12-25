import { z } from 'zod'
import { JobStatusSchema, type JobStatus } from '../common'

// D-010. CLOSED es final.
export const JOB_STATUS_TRANSITIONS: Record<JobStatus, readonly JobStatus[]> = {
  DRAFT: ['ACTIVE', 'CLOSED'],
  ACTIVE: ['PAUSED', 'CLOSED'],
  PAUSED: ['ACTIVE', 'CLOSED'],
  CLOSED: [],
}

export function canChangeJobStatus(from: JobStatus, to: JobStatus): boolean {
  return JOB_STATUS_TRANSITIONS[from].includes(to)
}

export const JobStatusInputSchema = z.object({ status: JobStatusSchema })
export type JobStatusInput = z.infer<typeof JobStatusInputSchema>
