import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { AppError } from './error.middleware';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401);
    }

    const token = authHeader.split(' ')[1];
    
    // Verify token
    const payload = authService.verifyToken(token);
    
    // Attach user info to request
    req.user = payload;
    
    next();
  } catch (error) {
    next(new AppError('Invalid or expired token', 401));
  }
};

// Middleware to check specific roles
export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required', 401);
      }

      if (!roles.includes(req.user.role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

// Specific role middlewares
export const superAdminOnly = requireRole('super_admin');
export const tenantAdminOnly = requireRole('tenant_admin', 'super_admin');
export const staffOrAbove = requireRole('staff', 'tenant_admin', 'super_admin');