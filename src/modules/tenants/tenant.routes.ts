import { Router } from 'express';
import { tenantController } from './tenant.controller';
import { asyncHandler } from '../../middleware/async.middleware';

const router = Router();

// Add health check endpoint
router.get('/health', (req, res) => {
  tenantController.healthCheck(req, res);
});

// Tenant routes
router.post('/', asyncHandler(tenantController.createTenant));
router.get('/', asyncHandler(tenantController.getAllTenants));
router.get('/:id', asyncHandler(tenantController.getTenant));
router.put('/:id', asyncHandler(tenantController.updateTenant));
router.delete('/:id', asyncHandler(tenantController.deleteTenant));

export default router;