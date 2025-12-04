import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn,
  BeforeInsert,
  BeforeUpdate
} from 'typeorm';

@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar')
  name: string;

  @Column('varchar', { nullable: true, unique: true })
  subdomain: string | null;

  @Column('varchar', { default: 'free' })
  plan: string; // Changed from enum to string

  @Column('simple-json', { default: '{}' }) // Changed from jsonb to simple-json for SQLite
  settings: Record<string, any>;

  @Column('boolean', { default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  validatePlan() {
    const validPlans = ['free', 'essentials', 'growth'];
    if (this.plan && !validPlans.includes(this.plan)) {
      throw new Error(`Invalid plan: ${this.plan}. Must be one of: ${validPlans.join(', ')}`);
    }
  }

  constructor(data?: Partial<Tenant>) {
    if (data) {
      Object.assign(this, data);
    }
  }
}