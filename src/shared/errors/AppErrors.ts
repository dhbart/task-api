// src/shared/errors/AppErrors.ts
//
// Erros de domínio tipados — cada um carrega seu HTTP status code.
// Isso permite que o error handler da API responda corretamente
// sem precisar de ifs espalhados pelos controllers.

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string
  ) {
    super(message)
    this.name = this.constructor.name
    Error.captureStackTrace(this, this.constructor)
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404, 'NOT_FOUND')
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 422, 'VALIDATION_ERROR')
  }
}

export class BusinessRuleError extends AppError {
  constructor(message: string) {
    super(message, 409, 'BUSINESS_RULE_ERROR')
  }
}
