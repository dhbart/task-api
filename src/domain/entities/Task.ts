// src/domain/entities/Task.ts
//
// CAMADA DE DOMÍNIO — o coração da aplicação.
// Esta classe não conhece Express, banco de dados, nem nada externo.
// Ela só sabe o que uma "Tarefa" é e quais regras ela tem.

export type TaskStatus = 'pending' | 'in_progress' | 'done'

export interface TaskProps {
  id: string
  title: string
  description: string
  status: TaskStatus
  createdAt: Date
  updatedAt: Date
}

export class Task {
  // Propriedades privadas: só acessíveis via getters.
  // Isso evita que alguém faça task.status = 'qualquer_coisa' por fora.
  private readonly _id: string
  private _title: string
  private _description: string
  private _status: TaskStatus
  private readonly _createdAt: Date
  private _updatedAt: Date

  private constructor(props: TaskProps) {
    this._id = props.id
    this._title = props.title
    this._description = props.description
    this._status = props.status
    this._createdAt = props.createdAt
    this._updatedAt = props.updatedAt
  }

  // Factory method: único jeito de criar uma Task válida.
  // Garante que nunca existe uma Task sem título, por exemplo.
  static create(props: Omit<TaskProps, 'status' | 'createdAt' | 'updatedAt'> & { id: string }): Task {
    if (!props.title || props.title.trim().length === 0) {
      throw new Error('Título da tarefa não pode ser vazio')
    }
    if (props.title.length > 120) {
      throw new Error('Título da tarefa não pode ter mais de 120 caracteres')
    }

    const now = new Date()
    return new Task({
      ...props,
      title: props.title.trim(),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    })
  }

  // Reconstitui uma Task a partir de dados persistidos (ex: banco de dados).
  static restore(props: TaskProps): Task {
    return new Task(props)
  }

  // Getters — leitura imutável das propriedades
  get id(): string { return this._id }
  get title(): string { return this._title }
  get description(): string { return this._description }
  get status(): TaskStatus { return this._status }
  get createdAt(): Date { return this._createdAt }
  get updatedAt(): Date { return this._updatedAt }

  // Métodos de negócio — a lógica vive aqui, não no controller.
  // "Uma tarefa sabe como atualizar a si mesma."
  update(data: { title?: string; description?: string }): void {
    if (data.title !== undefined) {
      if (data.title.trim().length === 0) throw new Error('Título não pode ser vazio')
      if (data.title.length > 120) throw new Error('Título não pode ter mais de 120 caracteres')
      this._title = data.title.trim()
    }
    if (data.description !== undefined) {
      this._description = data.description
    }
    this._updatedAt = new Date()
  }

  // Transições de status com regras de negócio embutidas
  start(): void {
    if (this._status !== 'pending') {
      throw new Error(`Tarefa não pode ser iniciada pois está com status "${this._status}"`)
    }
    this._status = 'in_progress'
    this._updatedAt = new Date()
  }

  complete(): void {
    if (this._status === 'done') {
      throw new Error('Tarefa já está concluída')
    }
    this._status = 'done'
    this._updatedAt = new Date()
  }

  // Serialização: converte a entidade para um objeto plano.
  // Útil para salvar no banco ou retornar na API.
  toJSON(): TaskProps {
    return {
      id: this._id,
      title: this._title,
      description: this._description,
      status: this._status,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    }
  }
}
