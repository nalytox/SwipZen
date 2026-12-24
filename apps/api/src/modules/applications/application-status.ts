import { APPLICATION_TRANSITIONS, type ApplicationTransition } from '@swipzen/shared/common'
import type { Application, Prisma } from '../../generated/prisma/client'
import { AppError } from '../../lib/errors'

export async function applyTransition(
  tx: Prisma.TransactionClient,
  applicationId: string,
  transition: ApplicationTransition,
): Promise<Application> {
  const { from, to } = APPLICATION_TRANSITIONS[transition]
  const isDecision = transition === 'ACCEPT' || transition === 'REJECT'
  // El estado va en el where para que de dos cambios simultáneos solo uno encuentre la fila.
  const [application] = await tx.application.updateManyAndReturn({
    where: { id: applicationId, status: { in: [...from] } },
    data: { status: to, decidedAt: isDecision ? new Date() : undefined },
  })
  if (!application) throw new AppError('INVALID_TRANSITION')
  return application
}
