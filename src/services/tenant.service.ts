import { AppDataSource } from '../config/database';
import { Tenant } from '../db/models/Tenant';
import { AppError } from '../middleware/error.middleware';

// Define plan types locally since TenantPlan enum was removed
type TenantPlan = 'free' | 'essentials' | 'growth';

export class TenantService {
  private tenantRepository = AppDataSource.getRepository(Tenant);

  async createTenant(data: {
    name: string;
    subdomain: string;
    plan?: TenantPlan;
    settings?: Record<string, any>;
  }) {
    // Check if subdomain already exists
    const existing = await this.tenantRepository.findOne({
      where: { subdomain: data.subdomain }
    });

    if (existing) {
      throw new AppError('Subdomain already taken', 400);
    }

    const tenant = this.tenantRepository.create({
      name: data.name,
      subdomain: data.subdomain,
      plan: data.plan || 'free',
      settings: data.settings || {}
    });

    return await this.tenantRepository.save(tenant);
  }

  async getTenantById(id: string) {
    const tenant = await this.tenantRepository.findOne({
      where: { id }
    });

    if (!tenant) {
      throw new AppError('Tenant not found', 404);
    }

    return tenant;
  }

  async getTenantBySubdomain(subdomain: string) {
    const tenant = await this.tenantRepository.findOne({
      where: { subdomain }
    });

    if (!tenant) {
      throw new AppError('Tenant not found', 404);
    }

    return tenant;
  }

  async getAllTenants() {
    return await this.tenantRepository.find({
      order: { createdAt: 'DESC' }
    });
  }

  async updateTenant(id: string, updates: Partial<Tenant>) {
    const tenant = await this.getTenantById(id);
    Object.assign(tenant, updates);
    return await this.tenantRepository.save(tenant);
  }
}

export const tenantService = new TenantService();