import { z } from 'zod';

/** Groq/LLMs often return nested objects where we expect plain text — coerce safely. */
function coerceToString(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  return JSON.stringify(val);
}

export const flexString = z.preprocess(coerceToString, z.string());
export const flexStringArray = z.array(flexString);

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createProjectSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(10).max(10000),
  industry: z.string().max(100).optional(),
  targetAudience: z.string().max(200).optional(),
  budgetRange: z.string().max(50).optional(),
  timeline: z.string().max(50).optional(),
  techPreferences: z.string().max(500).optional(),
  complianceRequirements: z.string().max(500).optional(),
});

export const ceoOutputSchema = z.object({
  vision: flexString,
  targetMarket: flexString,
  businessGoals: flexStringArray,
  revenueModel: flexString,
  competitiveAdvantage: flexString,
  businessRisks: z.array(z.object({ risk: flexString, mitigation: flexString })),
});

export const investorOutputSchema = z.object({
  marketPotential: flexString,
  startupScore: z.number().min(0).max(100),
  fundingReadiness: flexString,
  monetizationQuality: flexString,
  scalability: flexString,
  risks: z.array(z.object({ risk: flexString, severity: z.enum(['low', 'medium', 'high']) })),
  recommendation: flexString,
});

export const userStorySchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  acceptanceCriteria: z.array(z.string()),
  priority: z.enum(['must', 'should', 'could']),
  epicId: z.string().optional(),
});

export const pmOutputSchema = z.object({
  functionalRequirements: flexStringArray,
  nonFunctionalRequirements: flexStringArray,
  mvpScope: flexString,
  epics: z.array(z.object({ id: z.string(), title: z.string(), description: z.string() })),
  userStories: z.array(userStorySchema),
  acceptanceCriteria: flexStringArray,
  roadmap: z.array(z.object({ phase: flexString, duration: flexString, deliverables: flexStringArray })),
});

export const architectOutputSchema = z.object({
  highLevelArchitecture: flexString,
  lowLevelArchitecture: flexString,
  microservices: z.array(z.object({ name: z.string(), responsibility: z.string(), tech: z.string() })),
  apiDesign: z.object({
    style: z.string(),
    endpoints: z.array(z.object({ method: z.string(), path: z.string(), description: z.string() })),
  }),
  databaseDesign: z.object({
    type: z.string(),
    tables: z.array(z.object({ name: z.string(), columns: z.array(z.string()), relationships: z.array(z.string()).optional() })),
  }),
  cloudArchitecture: flexString,
  systemFlow: flexString,
});

export const frontendOutputSchema = z.object({
  modulePlan: flexString,
  pageStructure: z.array(z.object({ page: z.string(), purpose: z.string(), components: z.array(z.string()) })),
  components: z.array(z.object({ name: z.string(), type: z.string(), props: z.array(z.string()).optional() })),
  routes: z.array(z.object({ path: z.string(), component: z.string(), auth: z.boolean().optional() })),
  stateManagement: flexString,
  implementationTasks: z.array(z.object({ task: z.string(), priority: z.enum(['high', 'medium', 'low']), estimate: z.string() })),
});

export const backendOutputSchema = z.object({
  servicePlan: flexString,
  apiEndpoints: z.array(z.object({ method: z.string(), path: z.string(), handler: z.string(), auth: z.boolean() })),
  businessLogic: z.array(z.object({ module: z.string(), description: z.string() })),
  authFlow: flexString,
  databaseInteraction: flexString,
  integrationTasks: z.array(z.object({ task: z.string(), service: z.string(), priority: z.enum(['high', 'medium', 'low']) })),
});

export const qaOutputSchema = z.object({
  testStrategy: flexString,
  manualTestCases: z.array(z.object({ id: z.string(), title: z.string(), steps: z.array(z.string()), expected: z.string() })),
  automationTestCases: z.array(z.object({ id: z.string(), title: z.string(), type: z.enum(['unit', 'integration', 'e2e']), framework: z.string() })),
  edgeCases: flexStringArray,
  regressionPlan: flexString,
  bugReportFormat: flexString,
});

export const securityOutputSchema = z.object({
  authReview: flexString,
  authorizationReview: flexString,
  apiSecurity: flexString,
  dataPrivacy: flexString,
  secretsManagement: flexString,
  complianceRisks: z.array(z.object({ regulation: z.string(), risk: z.string(), mitigation: z.string() })),
  threatModel: z.object({
    threats: z.array(z.object({ threat: z.string(), likelihood: z.string(), impact: z.string(), mitigation: z.string() })),
  }),
});

export const devopsOutputSchema = z.object({
  dockerSetup: flexString,
  cicdPipeline: flexString,
  environmentSetup: z.object({
    development: flexStringArray,
    staging: flexStringArray,
    production: flexStringArray,
  }),
  deploymentPlan: flexString,
  monitoringPlan: flexString,
  loggingPlan: flexString,
  rollbackStrategy: flexString,
});

export const AGENT_SCHEMAS = {
  ceo: ceoOutputSchema,
  investor: investorOutputSchema,
  pm: pmOutputSchema,
  architect: architectOutputSchema,
  frontend: frontendOutputSchema,
  backend: backendOutputSchema,
  qa: qaOutputSchema,
  security: securityOutputSchema,
  devops: devopsOutputSchema,
} as const;
