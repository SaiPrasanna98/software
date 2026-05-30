export const AGENT_ORDER = [
  'ceo',
  'investor',
  'pm',
  'architect',
  'frontend',
  'backend',
  'qa',
  'security',
  'devops',
] as const;

export type AgentType = (typeof AGENT_ORDER)[number];

export const AGENT_LABELS: Record<AgentType, string> = {
  ceo: 'CEO Agent',
  investor: 'Investor Agent',
  pm: 'Product Manager Agent',
  architect: 'Solution Architect Agent',
  frontend: 'Frontend Developer Agent',
  backend: 'Backend Developer Agent',
  qa: 'QA Agent',
  security: 'Security Agent',
  devops: 'DevOps Agent',
};

export const AGENT_DESCRIPTIONS: Record<AgentType, string> = {
  ceo: 'Creates project vision, target market, business goals, revenue model, competitive advantage, and business risks.',
  investor: 'Evaluates market potential, startup score, funding readiness, monetization quality, scalability, and risk.',
  pm: 'Creates functional requirements, non-functional requirements, MVP scope, epics, user stories, acceptance criteria, and roadmap.',
  architect: 'Creates high-level architecture, low-level architecture, microservices design, API design, database design, cloud architecture, and system flow.',
  frontend: 'Creates frontend module plan, page structure, UI components, routes, state management plan, and frontend implementation tasks.',
  backend: 'Creates backend service plan, API endpoints, business logic, authentication flow, database interaction plan, and integration tasks.',
  qa: 'Creates test strategy, manual test cases, automation test cases, edge cases, regression plan, and bug report format.',
  security: 'Reviews authentication, authorization, API security, data privacy, secrets management, compliance risks, and threat model.',
  devops: 'Creates Docker setup, CI/CD pipeline, environment setup, deployment plan, monitoring plan, logging plan, and rollback strategy.',
};

export const PROJECT_STATUSES = ['draft', 'running', 'paused', 'failed', 'completed'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const OUTPUT_STATUSES = ['pending', 'running', 'completed', 'failed'] as const;
export type OutputStatus = (typeof OUTPUT_STATUSES)[number];

export const AI_PROVIDERS = ['groq', 'openrouter', 'openai', 'anthropic'] as const;
export type AIProvider = (typeof AI_PROVIDERS)[number];

/** Approximate cost per 1M tokens (USD) for cost estimation */
export const TOKEN_COSTS: Record<string, { input: number; output: number }> = {
  'llama-3.3-70b-versatile': { input: 0.59, output: 0.79 },
  'gpt-4o': { input: 2.5, output: 10 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'claude-3-5-sonnet': { input: 3, output: 15 },
  default: { input: 1, output: 3 },
};
