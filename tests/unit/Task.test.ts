// tests/unit/Task.test.ts
//
// Testes unitários da entidade Task.
// Não precisam de banco, express ou qualquer dependência externa.
// São os testes mais rápidos e importantes da aplicação.

import { Task } from '../../src/domain/entities/Task'

describe('Task entity', () => {

  describe('Task.create()', () => {
    it('deve criar uma tarefa com status "pending"', () => {
      const task = Task.create({ id: '1', title: 'Estudar TypeScript', description: '' })
      expect(task.status).toBe('pending')
    })

    it('deve fazer trim no título', () => {
      const task = Task.create({ id: '1', title: '  Estudar  ', description: '' })
      expect(task.title).toBe('Estudar')
    })

    it('deve lançar erro se o título for vazio', () => {
      expect(() => Task.create({ id: '1', title: '', description: '' }))
        .toThrow('Título da tarefa não pode ser vazio')
    })

    it('deve lançar erro se o título tiver mais de 120 caracteres', () => {
      const longTitle = 'a'.repeat(121)
      expect(() => Task.create({ id: '1', title: longTitle, description: '' }))
        .toThrow('Título da tarefa não pode ter mais de 120 caracteres')
    })

    it('deve registrar createdAt e updatedAt iguais na criação', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      expect(task.createdAt.getTime()).toBeCloseTo(task.updatedAt.getTime(), -2)
    })
  })

  describe('task.start()', () => {
    it('deve mudar status para "in_progress"', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      task.start()
      expect(task.status).toBe('in_progress')
    })

    it('não deve permitir iniciar uma tarefa já iniciada', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      task.start()
      expect(() => task.start()).toThrow('Tarefa não pode ser iniciada')
    })

    it('não deve permitir iniciar uma tarefa concluída', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      task.start()
      task.complete()
      expect(() => task.start()).toThrow('Tarefa não pode ser iniciada')
    })
  })

  describe('task.complete()', () => {
    it('deve mudar status para "done" a partir de "pending"', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      task.complete()
      expect(task.status).toBe('done')
    })

    it('deve mudar status para "done" a partir de "in_progress"', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      task.start()
      task.complete()
      expect(task.status).toBe('done')
    })

    it('não deve permitir concluir uma tarefa já concluída', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      task.complete()
      expect(() => task.complete()).toThrow('Tarefa já está concluída')
    })
  })

  describe('task.update()', () => {
    it('deve atualizar o título', () => {
      const task = Task.create({ id: '1', title: 'Antigo', description: '' })
      task.update({ title: 'Novo' })
      expect(task.title).toBe('Novo')
    })

    it('deve atualizar updatedAt após update', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      const before = task.updatedAt.getTime()
      task.update({ title: 'Novo título' })
      expect(task.updatedAt.getTime()).toBeGreaterThanOrEqual(before)
    })

    it('não deve permitir atualizar para título vazio', () => {
      const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
      expect(() => task.update({ title: '   ' })).toThrow('Título não pode ser vazio')
    })
  })
})

describe('Task.restore()', () => {
  it('deve reconstituir a task com os dados fornecidos', () => {
    const now = new Date()
    const task = Task.restore({ id: 'x1', title: 'Restaurada', description: 'desc', status: 'in_progress', createdAt: now, updatedAt: now })
    expect(task.status).toBe('in_progress')
    expect(task.id).toBe('x1')
  })
})

describe('task.update() extended', () => {
  it('não deve permitir título com mais de 120 chars', () => {
    const task = Task.create({ id: '1', title: 'Tarefa', description: '' })
    expect(() => task.update({ title: 'a'.repeat(121) })).toThrow('mais de 120')
  })

  it('deve atualizar apenas descrição mantendo título', () => {
    const task = Task.create({ id: '1', title: 'Original', description: 'antiga' })
    task.update({ description: 'nova' })
    expect(task.title).toBe('Original')
    expect(task.description).toBe('nova')
  })
})
