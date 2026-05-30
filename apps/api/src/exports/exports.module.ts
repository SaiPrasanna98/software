import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ExportsController } from './exports.controller';
import { ExportsService } from './exports.service';
import { Project } from '../entities/project.entity';
import { AgentOutput } from '../entities/agent-output.entity';
import { ProjectsModule } from '../projects/projects.module';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Project, AgentOutput]), ProjectsModule],
  controllers: [ExportsController],
  providers: [ExportsService],
})
export class ExportsModule {}
