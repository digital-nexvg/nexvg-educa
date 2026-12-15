import express from 'express'
import type { ErrorRequestHandler } from 'express'
import { checkDatabase } from './database.ts'
import { createAuthRouter } from './auth.ts'
import { createSchoolsRouter } from './schools.ts'
import { createSchoolAuthRouter } from './school-auth.ts'
import { createSchoolStaffRouter, createTeacherClassesRouter } from './school-staff.ts'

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

  app.use('/api/v1/admin/auth', createAuthRouter())
  app.use('/api/v1/admin/schools', createSchoolsRouter())
  app.use('/api/v1/school/auth', createSchoolAuthRouter())
  app.use('/api/v1/teacher/auth', createSchoolAuthRouter(undefined, 'TEACHER'))
  app.use('/api/v1/student/auth', createSchoolAuthRouter(undefined, 'STUDENT'))
  app.use('/api/v1/guardian/auth', createSchoolAuthRouter(undefined, 'GUARDIAN'))
  app.use('/api/v1/teacher/classes', createTeacherClassesRouter())
  app.use('/api/v1/school', createSchoolStaffRouter())

  app.use((_request, response) => {
    response.status(404).json({ error: 'Rota não encontrada.' })
  })

  const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
    if (typeof error === 'object' && error !== null && 'type' in error &&
        (error.type === 'entity.parse.failed' || error.type === 'entity.too.large')) {
      response.status(error.type === 'entity.too.large' ? 413 : 400).json({ error: 'Requisição inválida.' })
      return
    }
    console.error('Erro interno na API:', error instanceof Error ? error.name : 'erro desconhecido')
    response.status(500).json({ error: 'Erro interno do servidor.' })
  }

  app.use(errorHandler)

  return app
}

export const app = createApp()
