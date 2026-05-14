import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';

export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.currentUser) {
      throw new AppError('Authentication required', 401);
    }

    if (!allowedRoles.includes(req.currentUser.role)) {
      throw new AppError('Forbidden', 403);
    }

    next();
  };
};
