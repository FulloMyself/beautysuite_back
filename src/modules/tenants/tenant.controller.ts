import { Request, Response } from 'express';
import { AppDataSource } from '../../config/database';
import { Tenant } from '../../db/models/Tenant';
import { AppError } from '../../middleware/error.middleware';

export class TenantController {
    // Don't initialize repository in class property
    // We'll get it in each method

    // Create a new tenant (salon/spa)
    async createTenant(req: Request, res: Response) {
        const tenantRepository = AppDataSource.getRepository(Tenant);

        try {
            const { name, subdomain, plan, settings } = req.body;

            // Validate
            if (!name || !subdomain) {
                throw new AppError('Name and subdomain are required', 400);
            }

            // Check if subdomain already exists
            const existing = await tenantRepository.findOne({
                where: { subdomain }
            });

            if (existing) {
                throw new AppError('Subdomain already taken', 400);
            }

            // Create tenant
            const tenant = tenantRepository.create({
                name,
                subdomain,
                plan: plan || 'free',
                settings: settings || {},
                isActive: true
            });

            const savedTenant = await tenantRepository.save(tenant);

            res.status(201).json({
                success: true,
                data: savedTenant,
                message: 'Tenant created successfully'
            });
        } catch (error) {
            throw error;
        }
    }

    // Get all tenants (for platform admin)
    async getAllTenants(req: Request, res: Response) {
        const tenantRepository = AppDataSource.getRepository(Tenant);

        try {
            const tenants = await tenantRepository.find({
                order: { createdAt: 'DESC' }
            });

            res.json({
                success: true,
                count: tenants.length,
                data: tenants
            });
        } catch (error) {
            throw error;
        }
    }

    // Get single tenant
    async getTenant(req: Request, res: Response) {
        const tenantRepository = AppDataSource.getRepository(Tenant);

        try {
            const { id } = req.params;
            const tenant = await tenantRepository.findOne({
                where: { id }
            });

            if (!tenant) {
                throw new AppError('Tenant not found', 404);
            }

            res.json({
                success: true,
                data: tenant
            });
        } catch (error) {
            throw error;
        }
    }

    // Update tenant
    async updateTenant(req: Request, res: Response) {
        const tenantRepository = AppDataSource.getRepository(Tenant);

        try {
            const { id } = req.params;
            const updates = req.body;

            const tenant = await tenantRepository.findOne({
                where: { id }
            });

            if (!tenant) {
                throw new AppError('Tenant not found', 404);
            }

            // Don't allow changing subdomain if it already exists
            if (updates.subdomain && updates.subdomain !== tenant.subdomain) {
                const existing = await tenantRepository.findOne({
                    where: { subdomain: updates.subdomain }
                });
                if (existing) {
                    throw new AppError('Subdomain already taken', 400);
                }
            }

            Object.assign(tenant, updates);
            const updatedTenant = await tenantRepository.save(tenant);

            res.json({
                success: true,
                data: updatedTenant,
                message: 'Tenant updated successfully'
            });
        } catch (error) {
            throw error;
        }
    }

    // Delete tenant (soft delete)
    async deleteTenant(req: Request, res: Response) {
        const tenantRepository = AppDataSource.getRepository(Tenant);

        try {
            const { id } = req.params;

            const tenant = await tenantRepository.findOne({
                where: { id }
            });

            if (!tenant) {
                throw new AppError('Tenant not found', 404);
            }

            tenant.isActive = false;
            await tenantRepository.save(tenant);

            res.json({
                success: true,
                message: 'Tenant deactivated successfully'
            });
        } catch (error) {
            throw error;
        }
    }

    // Add this method to TenantController class
    async healthCheck(req: Request, res: Response) {
        try {
            const tenantRepository = AppDataSource.getRepository(Tenant);
            const isConnected = AppDataSource.isInitialized;
            const count = await tenantRepository.count();

            res.json({
                success: true,
                database: isConnected ? 'Connected' : 'Disconnected',
                tenantCount: count,
                message: 'Tenant service is operational'
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
}

// Export singleton instance
export const tenantController = new TenantController();