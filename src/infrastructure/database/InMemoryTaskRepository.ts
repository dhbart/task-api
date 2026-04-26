// src/infrastructure/database/InMemoryTaskRepository.ts
//
// IMPLEMENTAÇÃO do repositório — pertence à infraestrutura.
// Usa um Map em memória. Fácil de trocar por PostgreSQL depois
// sem alterar nenhum use case ou entidade.

import { Task } from '@domain/entities/Task'
import { ITaskRepository, TaskFilters } from '@domain/repositories/ITaskRepository'

export class InMemoryTaskRepository implements ITaskRepository {
  // Map é mais eficiente que Array para buscas por id
  private tasks = new Map<string, Task>()

  async findAll(filters?: TaskFilters): Promise<Task[]> {
    let result = Array.from(this.tasks.values())

    if (filters?.status) {
      result = result.filter(t => t.status === filters.status)
    }

    // Mais recentes primeiro
    return result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  async findById(id: string): Promise<Task | null> {
    return this.tasks.get(id) ?? null
  }

  async save(task: Task): Promise<void> {
    this.tasks.set(task.id, task)
  }

  async update(task: Task): Promise<void> {
    if (!this.tasks.has(task.id)) return
    this.tasks.set(task.id, task)
  }

  async delete(id: string): Promise<void> {
    this.tasks.delete(id)
  }

  // Usado apenas nos testes para resetar o estado
  clear(): void {
    this.tasks.clear()
  }
}
