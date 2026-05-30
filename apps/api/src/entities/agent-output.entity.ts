import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import type { AgentType, OutputStatus } from '@ai-os/shared';
import { Project } from './project.entity';

@Entity('agent_outputs')
export class AgentOutput {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'project_id' })
  projectId!: string;

  @ManyToOne(() => Project, (project) => project.outputs)
  @JoinColumn({ name: 'project_id' })
  project!: Project;

  @Column({ name: 'agent_type' })
  agentType!: AgentType;

  @Column({ default: 1 })
  version!: number;

  @Column('jsonb', { default: {} })
  content!: Record<string, unknown>;

  @Column({ default: 'pending' })
  status!: OutputStatus;

  @Column({ name: 'error_message', nullable: true })
  errorMessage?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
