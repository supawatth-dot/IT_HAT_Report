import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';

export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('Error:', error);

  // Zod validation errors
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // JWT errors
  if (error instanceof TokenExpiredError) {
    res.status(401).json({
      success: false,
      message: 'Token has expired. Please login again.',
    });
    return;
  }

  if (error instanceof JsonWebTokenError) {
    res.status(401).json({
      success: false,
      message: 'Invalid token.',
    });
    return;
  }

  // Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002': {
        const fields = (error.meta?.target as string[]) ?? ['field'];
        res.status(409).json({
          success: false,
          message: `A record with this ${fields.join(', ')} already exists.`,
        });
        return;
      }
      case 'P2025':
        res.status(404).json({
          success: false,
          message: 'Record not found.',
        });
        return;
      case 'P2003':
        res.status(400).json({
          success: false,
          message: 'Related record not found. Check foreign key references.',
        });
        return;
      default:
        res.status(400).json({
          success: false,
          message: 'Database operation failed.',
          errors: { code: error.code },
        });
        return;
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({
      success: false,
      message: 'Invalid data provided to database.',
    });
    return;
  }

  // Generic Error with custom status code
  if (error instanceof Error) {
    const statusCode = (error as Error & { statusCode?: number }).statusCode ?? 500;
    res.status(statusCode).json({
      success: false,
      message: statusCode === 500 ? 'Internal server error.' : error.message,
    });
    return;
  }

  // Unknown error
  res.status(500).json({
    success: false,
    message: 'An unexpected error occurred.',
  });
}

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
