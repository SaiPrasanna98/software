import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { Project } from '../entities/project.entity';
import { AgentOutput } from '../entities/agent-output.entity';
import { AIRun } from '../entities/ai-run.entity';
import { WorkflowRun } from '../entities/workflow-run.entity';
import { AuditLog } from '../entities/audit-log.entity';

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([Project, AgentOutput, AIRun, WorkflowRun, AuditLog]),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
