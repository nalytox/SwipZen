import { describe, expect, it } from 'vitest'
import { ResumeSchema } from '../../src/candidate'

const RESUME = {
  id: '2f1c6a4e-8f0b-4b6e-9a53-1d2f3c4b5a69',
  fileId: '5d0c7f3e-1b2a-4c8d-9e6f-3a4b5c6d7e8f',
  originalName: 'Currículum.pdf',
  size: 48213,
  isCurrent: true,
  createdAt: '2026-12-25T15:30:00.000Z',
}

describe('ResumeSchema', () => {
  it('acepta una versión del CV', () => {
    expect(ResumeSchema.parse(RESUME)).toEqual(RESUME)
  })

  it.each([
    ['createdAt', '2026-12-25'],
    ['fileId', 'cv.pdf'],
    ['size', 1.5],
    ['isCurrent', null],
  ])('rechaza %s con el valor %s', (field, value) => {
    const { error } = ResumeSchema.safeParse({ ...RESUME, [field]: value })
    expect(error?.issues.map((issue) => issue.path)).toEqual([[field]])
  })
})
