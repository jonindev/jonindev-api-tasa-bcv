import { Request, Response, NextFunction } from 'express';
import { DomainError } from '../../domain/errors/DomainError';
import { env } from '../config/env';

interface AppError extends Error {
  statusCode?: number;
}

export function errorMiddleware(
  err: AppError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const statusCode = err.statusCode ?? (err instanceof DomainError ? err.statusCode : 500);
  const isProduction = env.NODE_ENV === 'production';

  console.error(`[${new Date().toISOString()}] ERROR ${statusCode} - ${req.method} ${req.path}:`, err.message);

  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Error interno del servidor.',
    ...(isProduction ? {} : { stack: err.stack }),
  });
}

export function notFoundMiddleware(req: Request, res: Response): void {
  res.status(404).json({
    status: 'error',
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
}
