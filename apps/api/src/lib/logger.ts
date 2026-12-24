import { pino, type DestinationStream, type Logger, type LoggerOptions } from 'pino'
import { env } from '../config/env'

const PERSONAL_FIELDS = [
  'email',
  'contactEmail',
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'authorization',
  'cookie',
  'phone',
  'firstName',
  'lastName',
  'coverLetter',
  'originalName',
]

const redact = {
  paths: ['', '*.', '*.*.', '*.*.*.'].flatMap((prefix) =>
    PERSONAL_FIELDS.map((field) => prefix + field),
  ),
  censor: '[oculto]',
}

// Su mensaje trae los datos de la consulta, email incluido, también con errorFormat 'minimal'.
const LEAKY_ERROR = 'PrismaClientValidationError'

function serializeError(err: unknown) {
  if (!(err instanceof Error)) return err
  return {
    type: err.name,
    code: 'code' in err ? err.code : undefined,
    message: err.name === LEAKY_ERROR ? undefined : err.message,
    stack: err.stack
      ?.split('\n')
      .filter((line) => line.startsWith('    at '))
      .join('\n'),
  }
}

const hooks: LoggerOptions['hooks'] = {
  logMethod(args, method) {
    const [first, message] = args
    const err = first instanceof Object && 'err' in first ? first.err : first
    // Sin mensaje propio, pino copia err.message en msg y se salta el serializador.
    if (message === undefined && err instanceof Error && err.name === LEAKY_ERROR) {
      method.call(this, first, LEAKY_ERROR)
    } else {
      method.apply(this, args)
    }
  },
}

export function createLogger({
  level = 'info',
  destination,
}: { level?: string; destination?: DestinationStream } = {}): Logger {
  return pino({ level, redact, serializers: { err: serializeError }, hooks }, destination)
}

export const logger = createLogger({ level: env.nodeEnv === 'test' ? 'silent' : 'info' })
