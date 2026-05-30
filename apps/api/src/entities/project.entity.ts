import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import type { ProjectStatus, AgentType } from '@ai-os/shared';
import { User } from './user.entity';
import { AgentOutput } from './agent-output.entity';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @ManyToOne(() => User, (user) => user.projects)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column()
  title!: string;

  @Column('text')
  description!: string;

  @Column({ nullable: true })
  industry?: string;

  @Column({ name: 'target_audience', nullable: true })
  targetAudience?: string;

  @Column({ name: 'budget_range', nullable: true })
  budgetRange?: string;

  @Column({ nullable: true })
  timeline?: string;

  @Column({ name: 'tech_preferences', nullable: true })
  techPreferences?: string;

  @Column({ name: 'compliance_requirements', nullable: true })
  complianceRequirements?: string;

  @Column({ default: 'draft' })
  status!: ProjectStatus;

  @Column({ name: 'current_agent', nullable: true })
  currentAgent?: AgentType;

  @Column('jsonb', { nullable: true })
  blueprint?: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => AgentOutput, (output) => output.project)
  outputs!: AgentOutput[];
}
