// src/domain/use-cases/TaskUseCases.ts
//
// CASOS DE USO — orquestram o fluxo da aplicação.
// Cada método representa uma ação que o usuário pode executar.
// Eles não sabem nada sobre HTTP (sem req/res aqui).

import { v4 as uuidv4 } from 'uuid'
import { Task, TaskProps, TaskStatus } from '@domain/entities/Task'
import { ITaskRepository, TaskFilters } from '@domain/repositories/ITaskRepository'
import { NotFoundError, BusinessRuleError } from '@shared/errors/AppErrors'

// DTOs (Data Transfer Objects): definem o "contrato" de entrada/saída de cada caso de uso
export interface CreateTaskDTO {
  title: string
  description: string
}

export interface UpdateTaskDTO {
  title?: string
  description?: string
}

export class TaskUseCases {
  // Injeção de dependência: o repositório entra pelo construtor.
  // Isso facilita trocar a implementação e facilita muito os testes.
  constructor(private readonly taskRepository: ITaskRepository) {}

  async listTasks(filters?: TaskFilters): Promise<TaskProps[]> {
    const tasks = await this.taskRepository.findAll(filters)
    return tasks.map(t => t.toJSON())
  }

  async getTask(id: string): Promise<TaskProps> {
    const task = await this.taskRepository.findById(id)
    if (!task) throw new NotFoundError(`Tarefa com id "${id}" não encontrada`)
    return task.toJSON()
  }

  async createTask(data: CreateTaskDTO): Promise<TaskProps> {
    // A entidade valida as regras de negócio; o use case orquestra
    const task = Task.create({
      id: uuidv4(),
      title: data.title,
      description: data.description ?? '',
    })
    await this.taskRepository.save(task)
    return task.toJSON()
  }

  async updateTask(id: string, data: UpdateTaskDTO): Promise<TaskProps> {
    const task = await this.taskRepository.findById(id)
    if (!task) throw new NotFoundError(`Tarefa com id "${id}" não encontrada`)

    task.update(data)
    await this.taskRepository.update(task)
    return task.toJSON()
  }

  async changeStatus(id: string, newStatus: TaskStatus): Promise<TaskProps> {
    const task = await this.taskRepository.findById(id)
    if (!task) throw new NotFoundError(`Tarefa com id "${id}" não encontrada`)

    if (newStatus === 'in_progress') task.start()
    else if (newStatus === 'done') task.complete()
    else throw new BusinessRuleError(`Transição para status "${newStatus}" não é permitida via esta rota`)

    await this.taskRepository.update(task)
    return task.toJSON()
  }

  async deleteTask(id: string): Promise<void> {
    const task = await this.taskRepository.findById(id)
    if (!task) throw new NotFoundError(`Tarefa com id "${id}" não encontrada`)
    await this.taskRepository.delete(id)
  }
}
