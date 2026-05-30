import type { AgentType, AIProvider, OutputStatus, ProjectStatus } from './constants';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  description: string;
  industry?: string;
  targetAudience?: string;
  budgetRange?: string;
  timeline?: string;
  techPreferences?: string;
  complianceRequirements?: string;
  status: ProjectStatus;
  currentAgent?: AgentType;
  blueprint?: ProjectBlueprint;
  createdAt: Date;
  updatedAt: Date;
}

export interface AgentOutput {
  id: string;
  projectId: string;
  agentType: AgentType;
  version: number;
  content: Record<string, unknown>;
  status: OutputStatus;
  errorMessage?: string;
  createdAt: Date;
}

export interface AIRun {
  id: string;
  projectId: string;
  agentOutputId: string;
  provider: AIProvider;
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costUsd: number;
  durationMs: number;
  createdAt: Date;
}

export interface WorkflowRun {
  id: string;
  projectId: string;
  temporalWorkflowId: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: Date;
  completedAt?: Date;
}

export interface ProjectBlueprint {
  businessStrategy: Record<string, unknown>;
  requirements: Record<string, unknown>;
  useCases: unknown[];
  epics: unknown[];
  userStories: unknown[];
  architecture: Record<string, unknown>;
  databaseSchema: Record<string, unknown>;
  apiDesign: Record<string, unknown>;
  frontendPlan: Record<string, unknown>;
  backendPlan: Record<string, unknown>;
  testingPlan: Record<string, unknown>;
  securityReview: Record<string, unknown>;
  deploymentPlan: Record<string, unknown>;
  risks: unknown[];
  costEstimate: Record<string, unknown>;
  generatedAt: string;
}

export interface ProjectState {
  projectId: string;
  idea: string;
  metadata: {
    title: string;
    industry?: string;
    targetAudience?: string;
    budgetRange?: string;
    timeline?: string;
  };
  outputs: Partial<Record<AgentType, Record<string, unknown>>>;
  currentAgent?: AgentType;
}

export interface CreateProjectDto {
  title: string;
  description: string;
  industry?: string;
  targetAudience?: string;
  budgetRange?: string;
  timeline?: string;
  techPreferences?: string;
  complianceRequirements?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface CostSummary {
  totalTokens: number;
  totalCostUsd: number;
  byAgent: Record<AgentType, { tokens: number; costUsd: number }>;
  byProvider: Record<string, { tokens: number; costUsd: number }>;
}

export interface WorkflowStatus {
  projectId: string;
  status: ProjectStatus;
  currentAgent?: AgentType;
  completedAgents: AgentType[];
  pendingAgents: AgentType[];
  failedAgent?: AgentType;
  errorMessage?: string;
  progress: number;
}
