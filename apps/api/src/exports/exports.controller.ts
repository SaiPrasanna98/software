import { Controller, Get, Param, Res, UseGuards, Request } from '@nestjs/common';
import type { Response } from 'express';
import { JwtOrOptionalAuthGuard } from '../auth/jwt-or-optional-auth.guard';
import { ExportsService } from './exports.service';

@Controller('projects/:id/export')
@UseGuards(JwtOrOptionalAuthGuard)
export class ExportsController {
  constructor(private exportsService: ExportsService) {}

  @Get('markdown')
  async markdown(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
    @Res() res: Response,
  ) {
    const content = await this.exportsService.exportMarkdown(id, req.user.id);
    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="blueprint-${id}.md"`);
    res.send(content);
  }

  @Get('jira-csv')
  async jiraCsv(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
    @Res() res: Response,
  ) {
    const content = await this.exportsService.exportJiraCsv(id, req.user.id);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="jira-${id}.csv"`);
    res.send(content);
  }

  @Get('pdf')
  async pdf(
    @Param('id') id: string,
    @Request() req: { user: { id: string } },
    @Res() res: Response,
  ) {
    const buffer = await this.exportsService.exportPdf(id, req.user.id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="blueprint-${id}.pdf"`);
    res.send(buffer);
  }
}
