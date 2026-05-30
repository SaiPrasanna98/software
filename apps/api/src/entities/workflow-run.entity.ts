import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('workflow_runs')
export class WorkflowRun {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'project_id' })
  projectId!: string;

  @Column({ name: 'temporal_workflow_id' })
  temporalWorkflowId!: string;

  @Column({ default: 'running' })
  status!: 'running' | 'completed' | 'failed' | 'cancelled';

  @CreateDateColumn({ name: 'started_at' })
  startedAt!: Date;

  @Column({ name: 'completed_at', nullable: true })
  completedAt?: Date;
}
