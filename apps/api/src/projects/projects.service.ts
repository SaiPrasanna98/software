import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AGENT_ORDER, AGENT_LABELS, type AgentType, type WorkflowStatus } from '@ai-os/shared';
import { createTemporalClient, startProjectWorkflow } from '@ai-os/workflow';
import { Project } from '../entities/project.entity';
import { AgentOutput } from '../entities/agent-output.entity';
import { AIRun } from '../entities/ai-run.entity';
import { WorkflowRun } from '../entities/workflow-run.entity';
import { AuditLog } from '../entities/audit-log.entity';
import { CreateProjectDto } from './dto/create-project.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private projectsRepo: Repository<Project>,
    @InjectRepository(AgentOutput) private outputsRepo: Repository<AgentOutput>,
    @InjectRepository(AIRun) private aiRunsRepo: Repository<AIRun>,
    @InjectRepository(WorkflowRun) private workflowRunsRepo: Repository<WorkflowRun>,
    @InjectRepository(AuditLog) private auditRepo: Repository<AuditLog>,
  ) {}

  async findAll(userId: string) {
    return this.projectsRepo.find({
      where: { userId },
      order: { updatedAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string) {
    const project = await this.projectsRepo.findOne({ where: { id, userId } });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async create(userId: string, dto: CreateProjectDto) {
    const project = this.projectsRepo.create({ ...dto, userId, status: 'draft' });
    await this.projectsRepo.save(project);
    await this.log(userId, 'project.created', project.id);
    return project;
  }

  async delete(id: string, userId: string) {
    const project = await this.findOne(id, userId);
    await this.projectsRepo.remove(project);
    await this.log(userId, 'project.deleted', id);
    return { deleted: true };
  }

  async startWorkflow(id: string, userId: string) {
    const project = await this.findOne(id, userId);
    if (project.status === 'running') {
      throw new BadRequestException('Workflow already running');
    }

    const client = await createTemporalClient();
    const workflowId = await startProjectWorkflow(client, id);

    const run = this.workflowRunsRepo.create({
      projectId: id,
      temporalWorkflowId: workflowId,
      status: 'running',
    });
    await this.workflowRunsRepo.save(run);

    await this.projectsRepo.update(id, { status: 'running' });
    await this.log(userId, 'workflow.started', id, { workflowId });

    return { workflowId, status: 'running' };
  }

  async retryWorkflow(id: string, userId: string) {
    const project = await this.findOne(id, userId);
    if (project.status !== 'failed') {
      throw new BadRequestException('Can only retry failed workflows');
    }

    const startFromAgent = project.currentAgent ?? AGENT_ORDER[0];
    const client = await createTemporalClient();
    const workflowId = await startProjectWorkflow(client, id, startFromAgent);

    await this.workflowRunsRepo.save(
      this.workflowRunsRepo.create({
        projectId: id,
        temporalWorkflowId: workflowId,
        status: 'running',
      }),
    );

    await this.projectsRepo.update(id, { status: 'running' });
    await this.log(userId, 'workflow.retried', id, { workflowId, startFromAgent });

    return { workflowId, status: 'running', startFromAgent };
  }

  async getOutputs(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.outputsRepo.find({
      where: { projectId: id },
      order: { agentType: 'ASC', version: 'DESC' },
    });
  }

  async getOutputsByAgent(id: string, agentType: AgentType, userId: string) {
    await this.findOne(id, userId);
    return this.outputsRepo.find({
      where: { projectId: id, agentType },
      order: { version: 'DESC' },
    });
  }

  async getBlueprint(id: string, userId: string) {
    const project = await this.findOne(id, userId);
    if (!project.blueprint) {
      throw new NotFoundException('Blueprint not yet generated');
    }
    return project.blueprint;
  }

  async getWorkflowStatus(id: string, userId: string): Promise<WorkflowStatus> {
    const project = await this.findOne(id, userId);
    const outputs = await this.outputsRepo.find({ where: { projectId: id, status: 'completed' } });

    const completedSet = new Set(outputs.map((o) => o.agentType));
    const completedAgents = AGENT_ORDER.filter((a) => completedSet.has(a));
    const pendingAgents = AGENT_ORDER.filter((a) => !completedSet.has(a));

    return {
      projectId: id,
      status: project.status,
      currentAgent: project.currentAgent,
      completedAgents,
      pendingAgents,
      failedAgent: project.status === 'failed' ? project.currentAgent : undefined,
      progress: Math.round((completedAgents.length / AGENT_ORDER.length) * 100),
    };
  }

  async getCosts(id: string, userId: string) {
    await this.findOne(id, userId);
    const runs = await this.aiRunsRepo.find({ where: { projectId: id } });

    const byAgent: Record<string, { tokens: number; costUsd: number }> = {};
    const byProvider: Record<string, { tokens: number; costUsd: number }> = {};
    let totalTokens = 0;
    let totalCostUsd = 0;

    for (const run of runs) {
      totalTokens += run.totalTokens;
      totalCostUsd += Number(run.costUsd);

      const output = await this.outputsRepo.findOne({ where: { id: run.agentOutputId } });
      if (output) {
        if (!byAgent[output.agentType]) byAgent[output.agentType] = { tokens: 0, costUsd: 0 };
        byAgent[output.agentType].tokens += run.totalTokens;
        byAgent[output.agentType].costUsd += Number(run.costUsd);
      }

      if (!byProvider[run.provider]) byProvider[run.provider] = { tokens: 0, costUsd: 0 };
      byProvider[run.provider].tokens += run.totalTokens;
      byProvider[run.provider].costUsd += Number(run.costUsd);
    }

    return { totalTokens, totalCostUsd, byAgent, byProvider };
  }

  async getAgentTimeline(id: string, userId: string) {
    await this.findOne(id, userId);
    const outputs = await this.outputsRepo
      .createQueryBuilder('o')
      .where('o.project_id = :id', { id })
      .distinctOn(['o.agent_type'])
      .orderBy('o.agent_type')
      .addOrderBy('o.version', 'DESC')
      .getMany();

    return AGENT_ORDER.map((agentType) => {
      const output = outputs.find((o) => o.agentType === agentType);
      return {
        agentType,
        label: AGENT_LABELS[agentType],
        status: output?.status ?? 'pending',
        version: output?.version,
        completedAt: output?.status === 'completed' ? output.createdAt : undefined,
        errorMessage: output?.errorMessage,
      };
    });
  }

  private async log(userId: string, action: string, projectId?: string, metadata?: Record<string, unknown>) {
    await this.auditRepo.save(this.auditRepo.create({ userId, projectId, action, metadata }));
  }
}
