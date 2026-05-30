import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import type { AgentType } from '@ai-os/shared';
import { JwtOrOptionalAuthGuard } from '../auth/jwt-or-optional-auth.guard';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';

@Controller('projects')
@UseGuards(JwtOrOptionalAuthGuard)
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Get()
  findAll(@Request() req: { user: { id: string } }) {
    return this.projectsService.findAll(req.user.id);
  }

  @Post()
  create(@Request() req: { user: { id: string } }, @Body() dto: CreateProjectDto) {
    return this.projectsService.create(req.user.id, dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.findOne(id, req.user.id);
  }

  @Delete(':id')
  delete(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.delete(id, req.user.id);
  }

  @Post(':id/start')
  start(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.startWorkflow(id, req.user.id);
  }

  @Post(':id/retry')
  retry(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.retryWorkflow(id, req.user.id);
  }

  @Get(':id/outputs')
  getOutputs(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.getOutputs(id, req.user.id);
  }

  @Get(':id/outputs/:agentType')
  getOutputsByAgent(
    @Param('id') id: string,
    @Param('agentType') agentType: AgentType,
    @Request() req: { user: { id: string } },
  ) {
    return this.projectsService.getOutputsByAgent(id, agentType, req.user.id);
  }

  @Get(':id/blueprint')
  getBlueprint(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.getBlueprint(id, req.user.id);
  }

  @Get(':id/workflow/status')
  getWorkflowStatus(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.getWorkflowStatus(id, req.user.id);
  }

  @Get(':id/timeline')
  getTimeline(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.getAgentTimeline(id, req.user.id);
  }

  @Get(':id/costs')
  getCosts(@Param('id') id: string, @Request() req: { user: { id: string } }) {
    return this.projectsService.getCosts(id, req.user.id);
  }
}
