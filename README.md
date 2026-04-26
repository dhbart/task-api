# Task API

REST API de gerenciamento de tarefas construída com **Node.js**, **TypeScript** e **Clean Architecture**.

[!\[CI](https://github.com/dhbart/task-api/actions/workflows/ci.yml/badge.svg)](https://github.com/dhbart/task-api/actions)
!\[Coverage](https://img.shields.io/badge/coverage-80%25-brightgreen)
!\[Node](https://img.shields.io/badge/node-20.x-green)
!\[TypeScript](https://img.shields.io/badge/typescript-5.x-blue)

## Sobre o projeto

Este projeto demonstra a aplicação prática de princípios de arquitetura e boas práticas de engenharia de software em uma API Node.js com TypeScript.

**Decisões arquiteturais importantes:**

* **Clean Architecture** com separação clara de camadas (Domain → Application → Infrastructure)
* **Dependency Inversion Principle**: o domínio define interfaces; a infraestrutura implementa
* **Rich Domain Model**: a entidade `Task` encapsula suas próprias regras de negócio
* **Factory Method** para criação de entidades sempre válidas
* **Testes em pirâmide**: unitários (entidade) + integração (API completa)

## Arquitetura

```
src/
├── domain/                    # Núcleo — sem dependências externas
│   ├── entities/Task.ts       # Entidade com regras de negócio
│   ├── repositories/          # Interfaces (contratos)
│   └── use-cases/             # Casos de uso da aplicação
├── infrastructure/            # Detalhes externos
│   ├── database/              # Implementação do repositório
│   └── http/                  # Express: controllers, routes, middlewares
└── shared/                    # Erros e tipos compartilhados
```

## Endpoints

|Método|Rota|Descrição|
|-|-|-|
|`GET`|`/health`|Health check|
|`GET`|`/tasks`|Listar tarefas (`?status=pending\|in\_progress\|done`)|
|`POST`|`/tasks`|Criar tarefa|
|`GET`|`/tasks/:id`|Buscar tarefa por id|
|`PATCH`|`/tasks/:id`|Atualizar título/descrição|
|`PATCH`|`/tasks/:id/status`|Mudar status (`in\_progress` ou `done`)|
|`DELETE`|`/tasks/:id`|Deletar tarefa|

## Fluxo de status

```
pending ──► in\_progress ──► done
   └─────────────────────────►
```

## Como rodar localmente

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento (hot reload)
npm run dev

# Rodar testes
npm test

# Rodar testes com relatório de cobertura
npm run test:coverage

# Build para produção
npm run build \&\& npm start
```

## Exemplo de uso

```bash
# Criar uma tarefa
curl -X POST http://localhost:3000/tasks \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Estudar TypeScript", "description": "Focar em generics e utility types"}'

# Listar tarefas pendentes
curl http://localhost:3000/tasks?status=pending

# Iniciar uma tarefa
curl -X PATCH http://localhost:3000/tasks/{id}/status \\
  -H "Content-Type: application/json" \\
  -d '{"status": "in\_progress"}'

# Concluir uma tarefa
curl -X PATCH http://localhost:3000/tasks/{id}/status \\
  -H "Content-Type: application/json" \\
  -d '{"status": "done"}'
```

## Stack

* **Runtime**: Node.js 20
* **Linguagem**: TypeScript 5 (strict mode)
* **Framework**: Express 4
* **Validação**: Zod
* **Testes**: Jest + Supertest
* **CI/CD**: GitHub Actions
* **Linting**: ESLint + @typescript-eslint

## Próximos passos (roadmap)

* \[ ] Persistência com PostgreSQL (troca apenas a implementação do repositório)
* \[ ] Autenticação JWT
* \[ ] Paginação na listagem
* \[ ] Docker + Docker Compose
* \[ ] Deploy na AWS (Elastic Beanstalk ou ECS)
* \[ ] Observabilidade com OpenTelemetry

