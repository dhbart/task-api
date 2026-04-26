// src/infrastructure/http/routes/taskRoutes.ts

import { Router } from 'express'
import { TaskController } from '@infrastructure/http/controllers/TaskController'

export function taskRoutes(controller: TaskController): Router {
  const router = Router()

  // GET  /tasks          → listar (com filtro ?status=pending)
  // POST /tasks          → criar
  router.route('/')
    .get(controller.list)
    .post(controller.create)

  // GET    /tasks/:id    → buscar por id
  // PATCH  /tasks/:id    → atualizar título/descrição
  // DELETE /tasks/:id    → deletar
  router.route('/:id')
    .get(controller.getById)
    .patch(controller.update)
    .delete(controller.delete)

  // PATCH /tasks/:id/status  → mudar status (in_progress | done)
  router.patch('/:id/status', controller.changeStatus)

  return router
}
