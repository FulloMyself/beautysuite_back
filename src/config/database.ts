import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { Tenant } from '../db/models/Tenant';
import { User, UserRole } from '../db/models/User';

dotenv.config();

console.log('🔧 Database configuration loading...');

const dataSourceConfig = {
  type: 'sqlite' as const,
  database: process.env.DB_DATABASE || './beautysuite.db',
  synchronize: true,
  logging: false,
  entities: [Tenant, User],
};

console.log('📁 Using SQLite database:', dataSourceConfig.database);

export const AppDataSource = new DataSource(dataSourceConfig);

export const initializeDatabase = async () => {
  try {
    console.log('🔌 Connecting to database...');
    
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
      console.log('✅ Database connected successfully');
    }
    
    // Create demo data
    await createDemoData();
    
  } catch (error: any) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

async function createDemoData() {
  try {
    const tenantRepo = AppDataSource.getRepository(Tenant);
    const userRepo = AppDataSource.getRepository(User);
    
    // Check if we have tenants
    const tenantCount = await tenantRepo.count();
    const userCount = await userRepo.count();
    
    console.log(`🏢 Tenants: ${tenantCount}`);
    console.log(`👤 Users: ${userCount}`);
    
    // Create demo tenants if none exist
    if (tenantCount === 0) {
      console.log('Creating demo tenants...');
      
      // Method 1: Create instances directly (type-safe)
      const tenant1 = new Tenant();
      tenant1.name = 'Sunshine Beauty Spa';
      tenant1.subdomain = 'sunshine-spa';
      tenant1.plan = 'essentials';
      tenant1.settings = { theme: 'light', currency: 'USD', timezone: 'America/New_York' };
      tenant1.isActive = true;
      await tenantRepo.save(tenant1);
      
      const tenant2 = new Tenant();
      tenant2.name = 'Urban Hair Studio';
      tenant2.subdomain = 'urban-hair';
      tenant2.plan = 'growth';
      tenant2.settings = { theme: 'dark', currency: 'EUR', timezone: 'Europe/London' };
      tenant2.isActive = true;
      await tenantRepo.save(tenant2);
      
      console.log('✅ Created 2 demo tenants');
    }
    
    // Create super admin if no users exist
    if (userCount === 0) {
      console.log('Creating super admin...');
      
      const superAdmin = new User();
      superAdmin.email = 'admin@beautysuite.com';
      superAdmin.password = 'admin123';
      superAdmin.firstName = 'System';
      superAdmin.lastName = 'Administrator';
      superAdmin.role = UserRole.SUPER_ADMIN;
      superAdmin.isActive = true;
      
      await userRepo.save(superAdmin);
      console.log('✅ Created super admin: admin@beautysuite.com / admin123');
      
      // Also create a demo customer
      const demoCustomer = new User();
      demoCustomer.email = 'customer@example.com';
      demoCustomer.password = 'customer123';
      demoCustomer.firstName = 'John';
      demoCustomer.lastName = 'Doe';
      demoCustomer.role = UserRole.CUSTOMER;
      demoCustomer.isActive = true;
      
      await userRepo.save(demoCustomer);
      console.log('✅ Created demo customer: customer@example.com / customer123');
      
      // Create a tenant admin for the first tenant
      const tenants = await tenantRepo.find();
      if (tenants.length > 0) {
        const tenantAdmin = new User();
        tenantAdmin.email = 'owner@sunshine-spa.com';
        tenantAdmin.password = 'owner123';
        tenantAdmin.firstName = 'Sarah';
        tenantAdmin.lastName = 'Johnson';
        tenantAdmin.role = UserRole.TENANT_ADMIN;
        tenantAdmin.tenant = tenants[0];
        tenantAdmin.tenantId = tenants[0].id;
        tenantAdmin.isActive = true;
        
        await userRepo.save(tenantAdmin);
        console.log('✅ Created tenant admin: owner@sunshine-spa.com / owner123');
      }
    }
    
  } catch (error: any) {
    console.error('⚠️ Demo data creation error:', error.message);
    // Don't exit - just log and continue
  }
}