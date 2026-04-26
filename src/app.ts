// src/app.ts
//
// Factory da aplicação Express — separada do server.ts
// para que os testes possam importar o app sem subir a porta.

import 'express-async-errors'
import express, { Application, Request, Response } from 'express'
import { InMemoryTaskRepository } from '@infrastructure/database/InMemoryTaskRepository'
import { TaskUseCases } from '@domain/use-cases/TaskUseCases'
import { TaskController } from '@infrastructure/http/controllers/TaskController'
import { taskRoutes } from '@infrastructure/http/routes/taskRoutes'
import { errorHandler } from '@infrastructure/http/middlewares/errorHandler'

export function createApp(): Application {
  const app = express()

  app.use(express.json())

  // Composição de dependências (poor man's DI container)
  // Em projetos maiores, use tsyringe ou inversify
  const repository = new InMemoryTaskRepository()
  const useCases = new TaskUseCases(repository)
  const controller = new TaskController(useCases)

  // Rotas
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
  })

  app.use('/tasks', taskRoutes(controller))

  // 404 para rotas não encontradas
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Rota não encontrada' } })
  })

  // Error handler sempre por último
  app.use(errorHandler)

  return app
}
