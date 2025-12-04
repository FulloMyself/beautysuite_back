import { AppDataSource } from '../config/database';
import { User, UserRole } from '../db/models/User';
import { Tenant } from '../db/models/Tenant';
import jwt from 'jsonwebtoken';
import { AppError } from '../middleware/error.middleware';

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  tenantId?: string | null;
}

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);
  private tenantRepository = AppDataSource.getRepository(Tenant);

  private readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
  private readonly JWT_EXPIRES_IN = '7d';

  // Register a new user
  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
    tenantId?: string;
  }) {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: data.email }
    });

    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    // If tenantId is provided, verify tenant exists
    let tenant: Tenant | null = null;
    if (data.tenantId) {
      tenant = await this.tenantRepository.findOne({
        where: { id: data.tenantId, isActive: true }
      });

      if (!tenant) {
        throw new AppError('Tenant not found or inactive', 404);
      }
    }

    // Create user
    const user = this.userRepository.create({
      email: data.email,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role || UserRole.CUSTOMER,
      tenant: tenant,
      tenantId: tenant?.id || null
    });

    const savedUser = await this.userRepository.save(user);

    // Generate JWT token
    const token = this.generateToken(savedUser);

    return {
      user: this.sanitizeUser(savedUser),
      token
    };
  }

  // Login user
  async login(email: string, password: string) {
    // Find user
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['tenant']
    });

    if (!user || !user.isActive) {
      throw new AppError('Invalid credentials', 401);
    }

    // Validate password
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      throw new AppError('Invalid credentials', 401);
    }

    // Generate JWT token
    const token = this.generateToken(user);

    return {
      user: this.sanitizeUser(user),
      token
    };
  }

  // Generate JWT token
  generateToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId
    };

    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN
    });
  }

  // Verify JWT token
  verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, this.JWT_SECRET) as JWTPayload;
    } catch (error) {
      throw new AppError('Invalid or expired token', 401);
    }
  }

  // Get user by ID
  async getUserById(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['tenant']
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return this.sanitizeUser(user);
  }

  // Update user
  async updateUser(id: string, updates: Partial<User>) {
    const user = await this.userRepository.findOne({
      where: { id }
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    Object.assign(user, updates);
    const updatedUser = await this.userRepository.save(user);

    return this.sanitizeUser(updatedUser);
  }

  // Remove sensitive data from user object
  private sanitizeUser(user: User): any {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // Create a super admin (platform owner)
  async createSuperAdmin(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    // Check if super admin already exists
    const existingAdmin = await this.userRepository.findOne({
      where: { role: UserRole.SUPER_ADMIN }
    });

    if (existingAdmin) {
      throw new AppError('Super admin already exists', 400);
    }

    return this.register({
      ...data,
      role: UserRole.SUPER_ADMIN
    });
  }

  // Create tenant admin (salon owner)
  async createTenantAdmin(tenantId: string, data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) {
    // Verify tenant exists
    const tenant = await this.tenantRepository.findOne({
      where: { id: tenantId, isActive: true }
    });

    if (!tenant) {
      throw new AppError('Tenant not found or inactive', 404);
    }

    return this.register({
      ...data,
      role: UserRole.TENANT_ADMIN,
      tenantId
    });
  }
}

export const authService = new AuthService();