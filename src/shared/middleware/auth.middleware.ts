import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util';

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Authentication required. Please provide a Bearer token.',
    });
    return;
  }

  const token = authHeader.substring(7);

  try {
    const payload = verifyToken(token);
    req.user = {
      id: payload.id,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };
    next();
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'TOKEN_EXPIRED') {
        res.status(401).json({
          success: false,
          message: 'Token has expired. Please login again.',
        });
        return;
      }
      if (error.message === 'TOKEN_INVALID') {
        res.status(401).json({
          success: false,
          message: 'Invalid token. Please login again.',
        });
        return;
      }
    }
    res.status(401).json({
      success: false,
      message: 'Authentication failed.',
    });
  }
}
