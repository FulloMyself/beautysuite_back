import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    BeforeInsert,
    BeforeUpdate,
    ManyToOne,
    JoinColumn
} from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Tenant } from './Tenant';

export enum UserRole {
    SUPER_ADMIN = 'super_admin',
    TENANT_ADMIN = 'tenant_admin',
    STAFF = 'staff',
    CUSTOMER = 'customer'
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column('varchar', { unique: true })
    email: string;

    @Column('varchar')
    password: string;

    @Column('varchar')
    firstName: string;

    @Column('varchar')
    lastName: string;

    @Column('varchar', { default: UserRole.CUSTOMER })
    role: UserRole;

    @Column('boolean', { default: true })
    isActive: boolean;

    // If this is a tenant user (salon owner/staff), link to tenant
    @ManyToOne(() => Tenant, { nullable: true })
    @JoinColumn()
    tenant: Tenant | null;

    @Column({ nullable: true })
    tenantId: string | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @BeforeInsert()
    @BeforeUpdate()
    async hashPassword() {
        // Only hash if password is modified
        if (this.password && !this.password.startsWith('$2a$')) {
            this.password = await bcrypt.hash(this.password, 10);
        }
    }

    async validatePassword(password: string): Promise<boolean> {
        return bcrypt.compare(password, this.password);
    }

    get fullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }

    // Check if user has a specific role
    hasRole(role: UserRole): boolean {
        return this.role === role;
    }

    // Check if user has any of the given roles
    hasAnyRole(roles: UserRole[]): boolean {
        return roles.includes(this.role);
    }

    // Check if user is platform admin
    get isSuperAdmin(): boolean {
        return this.role === UserRole.SUPER_ADMIN;
    }

    // Check if user is tenant admin
    get isTenantAdmin(): boolean {
        return this.role === UserRole.TENANT_ADMIN;
    }

    constructor(data?: Partial<User>) {
        if (data) {
            Object.assign(this, data);
        }
    }
}