// src/infrastructure/http/middlewares/errorHandler.ts
//
// Middleware de erros centralizado.
// Express chama isso automaticamente quando um erro é lançado
// em qualquer route handler (graças ao express-async-errors).

import { Request, Response, NextFunction } from 'express'
import { AppError } from '@shared/errors/AppErrors'

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Erros conhecidos (de domínio): respondemos com o status correto
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    })
    return
  }

  // Erros de negócio da entidade (throw new Error dentro de task.start(), etc.)
  // Re-mapeamos para 409 Conflict — regra de negócio violada
  if (err instanceof Error && !err.message.includes('Cannot')) {
    res.status(409).json({
      error: {
        code: 'BUSINESS_RULE_ERROR',
        message: err.message,
      },
    })
    return
  }

  // Erros inesperados: logamos internamente, devolvemos mensagem genérica
  console.error('[UNHANDLED ERROR]', err)
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ocorreu um erro interno. Tente novamente mais tarde.',
    },
  })
}
