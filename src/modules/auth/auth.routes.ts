import { Router } from 'express';
import { authController } from './auth.controller';
import { asyncHandler } from '../../middleware/async.middleware';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

// Public routes
router.post('/register', asyncHandler(authController.register));
router.post('/login', asyncHandler(authController.login));

// Initial setup route (create super admin - should be removed after first use)
router.post('/setup/super-admin', asyncHandler(authController.createSuperAdmin));

// Protected routes
router.get('/profile', authMiddleware, asyncHandler(authController.getProfile));
router.put('/profile', authMiddleware, asyncHandler(authController.updateProfile));

export default router;