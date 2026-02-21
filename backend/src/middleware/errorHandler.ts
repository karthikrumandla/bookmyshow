import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { Log } from '../prisma/mongodb';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = async (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err instanceof AppError ? err.message : 'Internal server error';

  console.error(`[ERROR] ${err.message}`, {
    path: req.path,
    method: req.method,
    stack: err.stack,
  });

  if (process.env.NODE_ENV !== 'test') {
    try {
      await Log.create({
        level: 'error',
        message: err.message,
        metadata: { stack: err.stack, path: req.path, method: req.method },
        userId: (req as any).user?.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        endpoint: req.path,
        method: req.method,
        statusCode,
      });
    } catch (logError) {
      console.error('Failed to save error log:', logError);
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export const notFound = (req: Request, res: Response, next: NextFunction): void => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(error);
};

export const handlePrismaError = (error: any): AppError => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        return new AppError('A record with this value already exists', 409);
      case 'P2025':
        return new AppError('Record not found', 404);
      default:
        return new AppError('Database operation failed', 400);
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return new AppError('Invalid data provided', 400);
  }

  return new AppError('Database error', 500);
};
