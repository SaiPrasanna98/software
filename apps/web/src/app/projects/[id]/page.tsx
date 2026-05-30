'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Button, Card, Badge, ProgressBar } from '@/components/ui';
import { api, downloadExport } from '@/lib/api';
import { formatDate, formatCost } from '@/lib/utils';
import {
  Play,
  RotateCcw,
  Download,
  CheckCircle2,
  Circle,
  Loader2,
  XCircle,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string;
  status: string;
  currentAgent?: string;
  blueprint?: Record<string, unknown>;
  createdAt: string;
}

interface TimelineItem {
  agentType: string;
  label: string;
  status: string;
  version?: number;
  completedAt?: string;
  errorMessage?: string;
}

interface WorkflowStatus {
  progress: number;
  status: string;
  currentAgent?: string;
}

interface CostSummary {
  totalTokens: number;
  totalCostUsd: number;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [workflow, setWorkflow] = useState<WorkflowStatus | null>(null);
  const [costs, setCosts] = useState<CostSummary | null>(null);
  const [expandedAgent, setExpandedAgent] = useState<string | null>(null);
  const [agentOutput, setAgentOutput] = useState<Record<string, unknown> | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = useCallback(async () => {
    const [proj, tl, wf, cost] = await Promise.all([
      api<Project>(`/projects/${id}`),
      api<TimelineItem[]>(`/projects/${id}/timeline`),
      api<WorkflowStatus>(`/projects/${id}/workflow/status`),
      api<CostSummary>(`/projects/${id}/costs`).catch(() => null),
    ]);
    setProject(proj);
    setTimeline(tl);
    setWorkflow(wf);
    if (cost) setCosts(cost);
  }, [id]);

  useEffect(() => {
    fetchData().catch(() => router.push('/dashboard'));
  }, [fetchData, router]);

  useEffect(() => {
    if (project?.status === 'running') {
      const interval = setInterval(fetchData, 5000);
      return () => clearInterval(interval);
    }
  }, [project?.status, fetchData]);

  const startWorkflow = async () => {
    setActionLoading(true);
    try {
      await api(`/projects/${id}/start`, { method: 'POST' });
      await fetchData();
    } finally {
      setActionLoading(false);
    }
  };

  const retryWorkflow = async () => {
    setActionLoading(true);
    try {
      await api(`/projects/${id}/retry`, { method: 'POST' });
      await fetchData();
    } finally {
      setActionLoading(false);
    }
  };

  const toggleAgent = async (agentType: string) => {
    if (expandedAgent === agentType) {
      setExpandedAgent(null);
      setAgentOutput(null);
      return;
    }
    setExpandedAgent(agentType);
    const outputs = await api<{ content: Record<string, unknown> }[]>(`/projects/${id}/outputs/${agentType}`);
    setAgentOutput(outputs[0]?.content ?? null);
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-5 w-5 text-green-400" />;
      case 'running': return <Loader2 className="h-5 w-5 text-blue-400 animate-spin" />;
      case 'failed': return <XCircle className="h-5 w-5 text-red-400" />;
      default: return <Circle className="h-5 w-5 text-zinc-500" />;
    }
  };

  if (!project) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-16 text-muted">Loading project...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold">{project.title}</h1>
              <Badge status={project.status} />
            </div>
            <p className="text-muted text-sm max-w-2xl">{project.description}</p>
            <p className="text-xs text-muted mt-2">Created {formatDate(project.createdAt)}</p>
          </div>
          <div className="flex gap-2">
            {project.status === 'draft' && (
              <Button onClick={startWorkflow} disabled={actionLoading}>
                <Play className="h-4 w-4 mr-2" />
                Start AI Company
              </Button>
            )}
            {project.status === 'failed' && (
              <Button onClick={retryWorkflow} disabled={actionLoading}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            )}
            {project.status === 'completed' && (
              <>
                <Button variant="secondary" size="sm" onClick={() => downloadExport(id, 'markdown')}>
                  <Download className="h-4 w-4 mr-1" /> MD
                </Button>
                <Button variant="secondary" size="sm" onClick={() => downloadExport(id, 'pdf')}>
                  <Download className="h-4 w-4 mr-1" /> PDF
                </Button>
                <Button variant="secondary" size="sm" onClick={() => downloadExport(id, 'jira-csv')}>
                  <Download className="h-4 w-4 mr-1" /> Jira
                </Button>
              </>
            )}
          </div>
        </div>

        {workflow && (
          <Card className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Workflow Progress</span>
              <span className="text-sm text-muted">{workflow.progress}%</span>
            </div>
            <ProgressBar value={workflow.progress} />
            {workflow.currentAgent && project.status === 'running' && (
              <p className="text-sm text-muted mt-2">
                Currently running: <span className="text-blue-300 capitalize">{workflow.currentAgent}</span> Agent
              </p>
            )}
          </Card>
        )}

        {costs && costs.totalTokens > 0 && (
          <Card className="mb-6">
            <h3 className="text-sm font-medium mb-2">AI Cost Summary</h3>
            <div className="flex gap-6 text-sm">
              <span>{costs.totalTokens.toLocaleString()} tokens</span>
              <span>{formatCost(costs.totalCostUsd)}</span>
            </div>
          </Card>
        )}

        <h2 className="text-lg font-semibold mb-4">Agent Pipeline</h2>
        <div className="space-y-2">
          {timeline.map((item) => (
            <Card key={item.agentType} className="p-4">
              <button
                className="w-full flex items-center gap-3 text-left"
                onClick={() => item.status === 'completed' && toggleAgent(item.agentType)}
                disabled={item.status !== 'completed'}
              >
                {statusIcon(item.status)}
                <div className="flex-1">
                  <span className="font-medium">{item.label}</span>
                  {item.completedAt && (
                    <span className="text-xs text-muted ml-2">v{item.version} · {formatDate(item.completedAt)}</span>
                  )}
                  {item.errorMessage && (
                    <p className="text-xs text-red-400 mt-1">{item.errorMessage}</p>
                  )}
                </div>
                {item.status === 'completed' && (
                  expandedAgent === item.agentType
                    ? <ChevronDown className="h-4 w-4 text-muted" />
                    : <ChevronRight className="h-4 w-4 text-muted" />
                )}
              </button>
              {expandedAgent === item.agentType && agentOutput && (
                <pre className="mt-4 p-4 rounded-lg bg-secondary text-xs overflow-x-auto max-h-96">
                  {JSON.stringify(agentOutput, null, 2)}
                </pre>
              )}
            </Card>
          ))}
        </div>

        {project.blueprint && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-4">Final Blueprint</h2>
            <Card>
              <pre className="text-xs overflow-x-auto max-h-[600px]">
                {JSON.stringify(project.blueprint, null, 2)}
              </pre>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
