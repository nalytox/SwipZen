import { describe, expect, it } from 'vitest'
import { JOB_STATUSES } from '../../src/common'
import { canChangeJobStatus } from '../../src/employer'

describe('canChangeJobStatus', () => {
  it('permite solo los cambios de D-010', () => {
    const allowed = JOB_STATUSES.flatMap((from) =>
      JOB_STATUSES.filter((to) => canChangeJobStatus(from, to)).map((to) => `${from} → ${to}`),
    )
    expect(allowed).toEqual([
      'DRAFT → ACTIVE',
      'DRAFT → CLOSED',
      'ACTIVE → PAUSED',
      'ACTIVE → CLOSED',
      'PAUSED → ACTIVE',
      'PAUSED → CLOSED',
    ])
  })
})
