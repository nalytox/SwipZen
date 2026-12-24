import { createApp } from './app'
import { env } from './config/env'
import { logger } from './lib/logger'

createApp().listen(env.port, (error) => {
  // Express 5 también llama aquí si no pudo tomar el puerto.
  if (error) throw error
  logger.info({ nodeEnv: env.nodeEnv, port: env.port }, 'API lista')
})
