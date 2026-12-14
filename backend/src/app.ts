import express from 'express'
import type { ErrorRequestHandler } from 'express'
import { checkDatabase } from './database.ts'

export function createApp(checkConnection: () => Promise<void> = checkDatabase) {
  const app = express()

  app.disable('x-powered-by')

  app.get('/api/v1/health', (_request, response) => {
    response.json({ status: 'ok' })
  })

  app.get('/api/v1/ready', async (_request, response) => {
    try {
      await checkConnection()
      response.json({ status: 'ok' })
    } catch (error: unknown) {
      console.error('Falha ao verificar conexão com o banco:', error instanceof Error ? error.name : 'erro desconhecido')
      response.status(503).json({ error: 'Serviço indisponível.' })
    }
  })

  app.use((_request, response) => {
    response.status(404).json({ error: 'Rota não encontrada.' })
  })

  const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
    console.error('Erro interno na API:', error instanceof Error ? error.name : 'erro desconhecido')
    response.status(500).json({ error: 'Erro interno do servidor.' })
  }

  app.use(errorHandler)

  return app
}

export const app = createApp()
