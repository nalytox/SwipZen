import { ERROR_CODES, ERROR_MESSAGES, type ErrorCode } from '@swipzen/shared/common'

export class AppError extends Error {
  override readonly name = 'AppError'
  readonly code: ErrorCode
  readonly status: number
  readonly details?: unknown

  constructor(code: ErrorCode, options: { message?: string; details?: unknown } = {}) {
    super(options.message ?? ERROR_MESSAGES[code])
    this.code = code
    this.status = ERROR_CODES[code]
    this.details = options.details
  }
}
