// src/domain/repositories/ITaskRepository.ts
//
// INTERFACE do repositório — pertence ao DOMÍNIO, não à infraestrutura.
// Isso é o Princípio de Inversão de Dependência (o D do SOLID):
// o domínio define O QUE precisa; a infraestrutura decide COMO fazer.
//
// Vantagem prática: trocar SQLite por PostgreSQL = trocar a implementação,
// sem tocar em nenhum use case ou entidade.

import { Task, TaskStatus } from '@domain/entities/Task'

export interface TaskFilters {
  status?: TaskStatus
}

export interface ITaskRepository {
  findAll(filters?: TaskFilters): Promise<Task[]>
  findById(id: string): Promise<Task | null>
  save(task: Task): Promise<void>
  update(task: Task): Promise<void>
  delete(id: string): Promise<void>
}
