// src/infrastructure/http/controllers/TaskController.ts
//
// CONTROLLER — traduz HTTP para casos de uso e vice-versa.
// Responsabilidade única: receber req, chamar o use case, devolver res.
// Nenhuma regra de negócio aqui.

import { Request, Response } from 'express'
import { z } from 'zod'
import { TaskUseCases } from '@domain/use-cases/TaskUseCases'
import { ValidationError } from '@shared/errors/AppErrors'
import { TaskStatus } from '@domain/entities/Task'

// Schemas Zod: validação e tipagem da entrada ao mesmo tempo
const createTaskSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório').max(120),
  description: z.string().default(''),
})

const updateTaskSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  description: z.string().optional(),
}).refine(data => Object.keys(data).length > 0, {
  message: 'Pelo menos um campo deve ser fornecido para atualização',
})

const changeStatusSchema = z.object({
  status: z.enum(['in_progress', 'done'], {
    errorMap: () => ({ message: 'Status deve ser "in_progress" ou "done"' }),
  }),
})

const filterSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'done']).optional(),
})

export class TaskController {
  constructor(private readonly useCases: TaskUseCases) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const parsed = filterSchema.safeParse(req.query)
    if (!parsed.success) throw new ValidationError(parsed.error.errors[0].message)

    const tasks = await this.useCases.listTasks(parsed.data)
    res.json({ data: tasks, count: tasks.length })
  }

  getById = async (req: Request, res: Response): Promise<void> => {
    const task = await this.useCases.getTask(req.params.id)
    res.json({ data: task })
  }

  create = async (req: Request, res: Response): Promise<void> => {
    const parsed = createTaskSchema.safeParse(req.body)
    if (!parsed.success) throw new ValidationError(parsed.error.errors[0].message)

    const task = await this.useCases.createTask(parsed.data)
    res.status(201).json({ data: task })
  }

  update = async (req: Request, res: Response): Promise<void> => {
    const parsed = updateTaskSchema.safeParse(req.body)
    if (!parsed.success) throw new ValidationError(parsed.error.errors[0].message)

    const task = await this.useCases.updateTask(req.params.id, parsed.data)
    res.json({ data: task })
  }

  changeStatus = async (req: Request, res: Response): Promise<void> => {
    const parsed = changeStatusSchema.safeParse(req.body)
    if (!parsed.success) throw new ValidationError(parsed.error.errors[0].message)

    const task = await this.useCases.changeStatus(req.params.id, parsed.data.status as TaskStatus)
    res.json({ data: task })
  }

  delete = async (req: Request, res: Response): Promise<void> => {
    await this.useCases.deleteTask(req.params.id)
    res.status(204).send()
  }
}
