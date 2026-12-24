import { pino, type DestinationStream, type Logger, type LoggerOptions } from 'pino'
import { env } from '../config/env'

const CENSOR = '[oculto]'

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
  'cookies',
  'set-cookie',
  'phone',
  'firstName',
  'lastName',
  'coverLetter',
  'originalName',
  // Así vienen en el req.file de multer.
  'originalname',
  'buffer',
]

const MAX_DEPTH = 5

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

// La opción redact de pino clona también un Buffer o una URL, y serializar ese clon lanza.
function hidePersonalData(value: unknown, depth = 0): unknown {
  if (!Array.isArray(value) && !isPlainObject(value)) return value
  // El tope corta los ciclos; lo que queda debajo sale oculto, no en claro.
  if (depth > MAX_DEPTH) return CENSOR
  if (Array.isArray(value)) return value.map((item) => hidePersonalData(item, depth + 1))
  return Object.fromEntries(
    Object.entries(value).map(([key, inner]) => [
      key,
      PERSONAL_FIELDS.includes(key) ? CENSOR : hidePersonalData(inner, depth + 1),
    ]),
  )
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

type LoggedRequest = { method?: string; originalUrl?: string; url?: string }

// Enteras traen el token, la cookie y el body; la query también puede llevar un token.
const serializers = {
  // Los datos de un child no pasan por el hook.
  ...Object.fromEntries(PERSONAL_FIELDS.map((field) => [field, () => CENSOR])),
  err: serializeError,
  req: (req: LoggedRequest | null) =>
    req && { method: req.method, path: (req.originalUrl ?? req.url)?.split('?')[0] },
  res: (res: { statusCode: number } | null) => res && { statusCode: res.statusCode },
}

const hooks: LoggerOptions['hooks'] = {
  logMethod(args, method) {
    const safeArgs = args.map((arg) => hidePersonalData(arg)) as typeof args
    const [data, message] = safeArgs
    const err = data instanceof Object && 'err' in data ? data.err : data
    // Sin mensaje propio, pino copia err.message en msg y se salta el serializador.
    if (message === undefined && err instanceof Error && err.name === LEAKY_ERROR) {
      safeArgs[1] = LEAKY_ERROR
    }
    method.apply(this, safeArgs)
  },
}

export function createLogger({
  level = 'info',
  destination,
}: { level?: string; destination?: DestinationStream } = {}): Logger {
  return pino({ level, serializers, hooks }, destination)
}

export const logger = createLogger({ level: env.nodeEnv === 'test' ? 'silent' : 'info' })
