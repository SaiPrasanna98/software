import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { AGENT_LABELS, AGENT_ORDER, type AgentType } from '@ai-os/shared';
import { Project } from '../entities/project.entity';
import { AgentOutput } from '../entities/agent-output.entity';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class ExportsService {
  private s3: S3Client;

  constructor(
    @InjectRepository(Project) private projectsRepo: Repository<Project>,
    @InjectRepository(AgentOutput) private outputsRepo: Repository<AgentOutput>,
    private projectsService: ProjectsService,
  ) {
    this.s3 = new S3Client({
      endpoint: process.env.S3_ENDPOINT,
      region: process.env.S3_REGION ?? 'us-east-1',
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY ?? 'minioadmin',
        secretAccessKey: process.env.S3_SECRET_KEY ?? 'minioadmin',
      },
      forcePathStyle: true,
    });
  }

  async exportMarkdown(projectId: string, userId: string): Promise<string> {
    const project = await this.projectsService.findOne(projectId, userId);
    const outputs = await this.getLatestOutputs(projectId);

    let md = `# ${project.title}\n\n`;
    md += `> ${project.description}\n\n`;
    md += `**Industry:** ${project.industry ?? 'N/A'} | **Status:** ${project.status}\n\n`;
    md += `---\n\n`;

    for (const agentType of AGENT_ORDER) {
      const output = outputs[agentType];
      if (!output) continue;
      md += `## ${AGENT_LABELS[agentType]}\n\n`;
      md += this.objectToMarkdown(output.content, 0);
      md += `\n---\n\n`;
    }

    if (project.blueprint) {
      md += `## Final Blueprint Summary\n\n`;
      md += this.objectToMarkdown(project.blueprint, 0);
    }

    return md;
  }

  async exportJiraCsv(projectId: string, userId: string): Promise<string> {
    await this.projectsService.findOne(projectId, userId);
    const outputs = await this.getLatestOutputs(projectId);
    const pm = outputs.pm?.content as {
      epics?: { id: string; title: string; description: string }[];
      userStories?: {
        id: string;
        title: string;
        description: string;
        acceptanceCriteria: string[];
        priority: string;
        epicId?: string;
      }[];
    };

    const headers = ['Summary', 'Issue Type', 'Description', 'Epic Link', 'Priority', 'Acceptance Criteria'];
    const rows: string[][] = [];

    for (const epic of pm?.epics ?? []) {
      rows.push([epic.title, 'Epic', epic.description, '', 'Medium', '']);
    }

    for (const story of pm?.userStories ?? []) {
      const epic = pm?.epics?.find((e) => e.id === story.epicId);
      rows.push([
        story.title,
        'Story',
        story.description,
        epic?.title ?? '',
        story.priority,
        story.acceptanceCriteria.join('; '),
      ]);
    }

    return [headers, ...rows].map((row) => row.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
  }

  async exportPdf(projectId: string, userId: string): Promise<Buffer> {
    const markdown = await this.exportMarkdown(projectId, userId);
    const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
body { font-family: -apple-system, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.6; }
h1 { color: #1a1a2e; } h2 { color: #16213e; border-bottom: 1px solid #eee; padding-bottom: 8px; }
code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
pre { background: #f4f4f4; padding: 16px; border-radius: 8px; overflow-x: auto; }
</style></head><body>${this.markdownToHtml(markdown)}</body></html>`;

    const puppeteer = await import('puppeteer');
    const browser = await puppeteer.default.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    const pdf = await page.pdf({ format: 'A4', margin: { top: '20mm', bottom: '20mm', left: '15mm', right: '15mm' } });
    await browser.close();
    return Buffer.from(pdf);
  }

  private async getLatestOutputs(projectId: string): Promise<Partial<Record<AgentType, AgentOutput>>> {
    const all = await this.outputsRepo.find({
      where: { projectId, status: 'completed' },
      order: { version: 'DESC' },
    });
    const map: Partial<Record<AgentType, AgentOutput>> = {};
    for (const output of all) {
      if (!map[output.agentType]) map[output.agentType] = output;
    }
    return map;
  }

  private objectToMarkdown(obj: unknown, depth: number): string {
    if (obj === null || obj === undefined) return '';
    if (typeof obj === 'string') return obj + '\n\n';
    if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj) + '\n\n';
    if (Array.isArray(obj)) {
      return obj.map((item) => {
        if (typeof item === 'object') return `- ${JSON.stringify(item, null, 2)}\n`;
        return `- ${item}\n`;
      }).join('') + '\n';
    }
    if (typeof obj === 'object') {
      let md = '';
      for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
        const heading = '#'.repeat(Math.min(depth + 3, 6));
        md += `${heading} ${key}\n\n`;
        md += this.objectToMarkdown(value, depth + 1);
      }
      return md;
    }
    return String(obj) + '\n\n';
  }

  private markdownToHtml(md: string): string {
    return md
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/^- (.*$)/gm, '<li>$1</li>')
      .replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`)
      .replace(/\n\n/g, '</p><p>')
      .replace(/^(?!<[hubl])/gm, '<p>')
      .replace(/---/g, '<hr>');
  }
}
