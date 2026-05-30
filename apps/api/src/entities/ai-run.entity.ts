import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import type { AIProvider } from '@ai-os/shared';

@Entity('ai_runs')
export class AIRun {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'project_id' })
  projectId!: string;

  @Column({ name: 'agent_output_id' })
  agentOutputId!: string;

  @Column()
  provider!: AIProvider;

  @Column()
  model!: string;

  @Column({ name: 'prompt_tokens', default: 0 })
  promptTokens!: number;

  @Column({ name: 'completion_tokens', default: 0 })
  completionTokens!: number;

  @Column({ name: 'total_tokens', default: 0 })
  totalTokens!: number;

  @Column({ name: 'cost_usd', type: 'decimal', precision: 10, scale: 6, default: 0 })
  costUsd!: number;

  @Column({ name: 'duration_ms', default: 0 })
  durationMs!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
