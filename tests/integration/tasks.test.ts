// tests/integration/tasks.test.ts
//
// Testes de integração: testam a API completa (HTTP → usecase → repositório).
// Usam supertest para fazer requisições reais sem subir a porta de rede.

import request from 'supertest'
import { createApp } from '../../src/app'
import { Application } from 'express'

describe('Tasks API', () => {
  let app: Application

  beforeEach(() => {
    // Cria uma instância nova (com repositório zerado) antes de cada teste
    app = createApp()
  })

  // ─── GET /health ────────────────────────────────────────────────────────────
  describe('GET /health', () => {
    it('deve retornar status ok', async () => {
      const res = await request(app).get('/health')
      expect(res.status).toBe(200)
      expect(res.body.status).toBe('ok')
    })
  })

  // ─── POST /tasks ─────────────────────────────────────────────────────────────
  describe('POST /tasks', () => {
    it('deve criar uma tarefa e retornar 201', async () => {
      const res = await request(app)
        .post('/tasks')
        .send({ title: 'Estudar Clean Architecture', description: 'Ler o livro do Uncle Bob' })

      expect(res.status).toBe(201)
      expect(res.body.data).toMatchObject({
        title: 'Estudar Clean Architecture',
        status: 'pending',
      })
      expect(res.body.data.id).toBeDefined()
    })

    it('deve retornar 422 se o título estiver ausente', async () => {
      const res = await request(app).post('/tasks').send({ description: 'sem título' })
      expect(res.status).toBe(422)
      expect(res.body.error.code).toBe('VALIDATION_ERROR')
    })

    it('deve retornar 422 se o título for vazio', async () => {
      const res = await request(app).post('/tasks').send({ title: '' })
      expect(res.status).toBe(422)
    })
  })

  // ─── GET /tasks ───────────────────────────────────────────────────────────
  describe('GET /tasks', () => {
    it('deve retornar lista vazia inicialmente', async () => {
      const res = await request(app).get('/tasks')
      expect(res.status).toBe(200)
      expect(res.body.data).toEqual([])
      expect(res.body.count).toBe(0)
    })

    it('deve listar tarefas criadas', async () => {
      await request(app).post('/tasks').send({ title: 'Tarefa 1', description: '' })
      await request(app).post('/tasks').send({ title: 'Tarefa 2', description: '' })

      const res = await request(app).get('/tasks')
      expect(res.body.count).toBe(2)
    })

    it('deve filtrar por status', async () => {
      const { body: { data: task } } = await request(app)
        .post('/tasks').send({ title: 'Tarefa para iniciar', description: '' })

      await request(app).patch(`/tasks/${task.id}/status`).send({ status: 'in_progress' })

      await request(app).post('/tasks').send({ title: 'Tarefa pendente', description: '' })

      const res = await request(app).get('/tasks?status=in_progress')
      expect(res.body.count).toBe(1)
      expect(res.body.data[0].status).toBe('in_progress')
    })
  })

  // ─── GET /tasks/:id ────────────────────────────────────────────────────────
  describe('GET /tasks/:id', () => {
    it('deve retornar a tarefa pelo id', async () => {
      const created = await request(app).post('/tasks').send({ title: 'Buscar por id', description: '' })
      const id = created.body.data.id

      const res = await request(app).get(`/tasks/${id}`)
      expect(res.status).toBe(200)
      expect(res.body.data.id).toBe(id)
    })

    it('deve retornar 404 para id inexistente', async () => {
      const res = await request(app).get('/tasks/id-que-nao-existe')
      expect(res.status).toBe(404)
      expect(res.body.error.code).toBe('NOT_FOUND')
    })
  })

  // ─── PATCH /tasks/:id ─────────────────────────────────────────────────────
  describe('PATCH /tasks/:id', () => {
    it('deve atualizar o título da tarefa', async () => {
      const created = await request(app).post('/tasks').send({ title: 'Original', description: '' })
      const id = created.body.data.id

      const res = await request(app).patch(`/tasks/${id}`).send({ title: 'Atualizado' })
      expect(res.status).toBe(200)
      expect(res.body.data.title).toBe('Atualizado')
    })

    it('deve retornar 422 se o body estiver vazio', async () => {
      const created = await request(app).post('/tasks').send({ title: 'Tarefa', description: '' })
      const res = await request(app).patch(`/tasks/${created.body.data.id}`).send({})
      expect(res.status).toBe(422)
    })
  })

  // ─── PATCH /tasks/:id/status ───────────────────────────────────────────────
  describe('PATCH /tasks/:id/status', () => {
    it('deve mudar status para in_progress', async () => {
      const created = await request(app).post('/tasks').send({ title: 'Tarefa', description: '' })
      const id = created.body.data.id

      const res = await request(app).patch(`/tasks/${id}/status`).send({ status: 'in_progress' })
      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('in_progress')
    })

    it('deve mudar status para done', async () => {
      const created = await request(app).post('/tasks').send({ title: 'Tarefa', description: '' })
      const id = created.body.data.id

      await request(app).patch(`/tasks/${id}/status`).send({ status: 'in_progress' })
      const res = await request(app).patch(`/tasks/${id}/status`).send({ status: 'done' })
      expect(res.status).toBe(200)
      expect(res.body.data.status).toBe('done')
    })

    it('deve retornar erro ao tentar iniciar tarefa já concluída', async () => {
      const created = await request(app).post('/tasks').send({ title: 'Tarefa', description: '' })
      const id = created.body.data.id

      await request(app).patch(`/tasks/${id}/status`).send({ status: 'done' })
      const res = await request(app).patch(`/tasks/${id}/status`).send({ status: 'in_progress' })
      expect(res.status).toBeGreaterThanOrEqual(400)
    })

    it('deve retornar 422 para status inválido', async () => {
      const created = await request(app).post('/tasks').send({ title: 'Tarefa', description: '' })
      const res = await request(app)
        .patch(`/tasks/${created.body.data.id}/status`)
        .send({ status: 'invalido' })
      expect(res.status).toBe(422)
    })
  })

  // ─── DELETE /tasks/:id ────────────────────────────────────────────────────
  describe('DELETE /tasks/:id', () => {
    it('deve deletar a tarefa e retornar 204', async () => {
      const created = await request(app).post('/tasks').send({ title: 'Deletar', description: '' })
      const id = created.body.data.id

      const del = await request(app).delete(`/tasks/${id}`)
      expect(del.status).toBe(204)

      const get = await request(app).get(`/tasks/${id}`)
      expect(get.status).toBe(404)
    })

    it('deve retornar 404 ao deletar id inexistente', async () => {
      const res = await request(app).delete('/tasks/nao-existe')
      expect(res.status).toBe(404)
    })
  })
})
