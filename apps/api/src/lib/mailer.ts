import nodemailer, { type NodemailerError } from 'nodemailer'
import { env, type Env } from '../config/env'

export type Mail = { to: string; subject: string; text: string }

export interface Mailer {
  send(mail: Mail): Promise<void>
}

// El error de nodemailer repite la respuesta del servidor, que suele traer el email.
class MailError extends Error {
  override readonly name = 'MailError'
  readonly code?: string
  readonly responseCode?: number

  constructor({ code, responseCode }: NodemailerError) {
    super(`No se pudo enviar el correo: ${[code, responseCode].filter(Boolean).join(' ')}`)
    this.code = code
    this.responseCode = responseCode
  }
}

export const outbox: Mail[] = []

export function createMailer(config: Env['mail']): Mailer {
  if (config.transport === 'memory') {
    return {
      async send(mail) {
        outbox.push(mail)
      },
    }
  }
  const { host, port, from } = config
  const transport = nodemailer.createTransport({ host, port })
  return {
    async send(mail) {
      try {
        await transport.sendMail({ ...mail, from })
      } catch (err) {
        throw new MailError(err as NodemailerError)
      }
    },
  }
}

export const mailer = createMailer(env.mail)
