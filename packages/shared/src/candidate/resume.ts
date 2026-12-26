import { z } from 'zod'

export const ResumeSchema = z.object({
  id: z.uuid(),
  fileId: z.uuid(),
  originalName: z.string(),
  size: z.int(),
  isCurrent: z.boolean(),
  createdAt: z.iso.datetime(),
})
export type Resume = z.infer<typeof ResumeSchema>
