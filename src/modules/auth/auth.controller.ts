import { Request, Response } from 'express';
import { authService } from '../../services/auth.service';
import { AppError } from '../../middleware/error.middleware';
import { UserRole } from '../../db/models/User';

export class AuthController {
  // Register new user
  async register(req: Request, res: Response) {
    try {
      const { email, password, firstName, lastName, role, tenantId } = req.body;

      // Validate required fields
      if (!email || !password || !firstName || !lastName) {
        throw new AppError('All fields are required', 400);
      }

      const result = await authService.register({
        email,
        password,
        firstName,
        lastName,
        role,
        tenantId
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result
      });
    } catch (error) {
      throw error;
    }
  }

  // Login user
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError('Email and password are required', 400);
      }

      const result = await authService.login(email, password);

      res.json({
        success: true,
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      throw error;
    }
  }

  // Get current user profile
  async getProfile(req: Request, res: Response) {
    try {
      // User ID should be attached by auth middleware
      const userId = (req as any).user?.userId;
      
      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      const user = await authService.getUserById(userId);

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      throw error;
    }
  }

  // Update user profile
  async updateProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.userId;
      
      if (!userId) {
        throw new AppError('Unauthorized', 401);
      }

      const { firstName, lastName, email } = req.body;
      const updates: any = {};

      if (firstName) updates.firstName = firstName;
      if (lastName) updates.lastName = lastName;
      if (email) updates.email = email;

      const updatedUser = await authService.updateUser(userId, updates);

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: updatedUser
      });
    } catch (error) {
      throw error;
    }
  }

  // Create super admin (protected endpoint)
  async createSuperAdmin(req: Request, res: Response) {
    try {
      // This should only be accessible via initial setup
      const { email, password, firstName, lastName } = req.body;

      if (!email || !password || !firstName || !lastName) {
        throw new AppError('All fields are required', 400);
      }

      const result = await authService.createSuperAdmin({
        email,
        password,
        firstName,
        lastName
      });

      res.status(201).json({
        success: true,
        message: 'Super admin created successfully',
        data: result
      });
    } catch (error) {
      throw error;
    }
  }
}

export const authController = new AuthController();