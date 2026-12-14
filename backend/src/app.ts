import express from 'express'
import type { ErrorRequestHandler } from 'express'

export const app = express()

app.disable('x-powered-by')

app.get('/api/v1/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use((_request, response) => {
  response.status(404).json({ error: 'Rota não encontrada.' })
})

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  console.error('Erro interno na API:', error instanceof Error ? error.name : 'erro desconhecido')
  response.status(500).json({ error: 'Erro interno do servidor.' })
}

app.use(errorHandler)
