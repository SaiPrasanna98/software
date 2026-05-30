import {
  AGENT_DEFINITIONS,
  AGENT_ORDER,
  AGENT_SCHEMAS,
  type AgentType,
  type ProjectState,
} from '@ai-os/shared';
import { Annotation, StateGraph, END, START } from '@langchain/langgraph';
import { createLLM, invokeLLM, parseJSONResponse, estimateCost, type LLMResult } from './llm';

export interface AgentRunResult {
  agentType: AgentType;
  content: Record<string, unknown>;
  llmResult: LLMResult;
  costUsd: number;
}

export interface GraphState {
  projectId: string;
  idea: string;
  metadata: ProjectState['metadata'];
  outputs: Partial<Record<AgentType, Record<string, unknown>>>;
  currentAgent?: AgentType;
  lastResult?: AgentRunResult;
  error?: string;
}

function buildUserPrompt(state: GraphState, agentType: AgentType): string {
  const def = AGENT_DEFINITIONS[agentType];
  const upstreamAgents = AGENT_ORDER.slice(0, AGENT_ORDER.indexOf(agentType));

  let prompt = `# Project Idea\n${state.idea}\n\n# Project Metadata\n${JSON.stringify(state.metadata, null, 2)}\n\n`;

  if (upstreamAgents.length > 0) {
    prompt += '# Upstream Agent Outputs\n';
    for (const upstream of upstreamAgents) {
      const output = state.outputs[upstream];
      if (output) {
        prompt += `\n## ${AGENT_DEFINITIONS[upstream].label}\n${JSON.stringify(output, null, 2)}\n`;
      }
    }
  }

  prompt += `\n# Your Task\nAs the ${def.label}, produce your analysis as JSON.`;
  return prompt;
}

function runAgentNode(agentType: AgentType) {
  return async (state: GraphState): Promise<Partial<GraphState>> => {
    try {
      const def = AGENT_DEFINITIONS[agentType];
      const schema = AGENT_SCHEMAS[agentType];
      const llm = createLLM();
      const provider = (process.env.AI_DEFAULT_PROVIDER as 'groq') ?? 'groq';
      const model = process.env.AI_DEFAULT_MODEL ?? 'llama-3.3-70b-versatile';

      const userPrompt = buildUserPrompt(state, agentType);
      const llmResult = await invokeLLM(llm, def.systemPrompt, userPrompt, provider, model);
      const parsed = parseJSONResponse<Record<string, unknown>>(llmResult.content);
      const validated = schema.parse(parsed);

      const costUsd = estimateCost(model, llmResult.promptTokens, llmResult.completionTokens);

      return {
        outputs: { ...state.outputs, [agentType]: validated },
        currentAgent: agentType,
        lastResult: {
          agentType,
          content: validated as Record<string, unknown>,
          llmResult,
          costUsd,
        },
        error: undefined,
      };
    } catch (err) {
      return {
        currentAgent: agentType,
        error: err instanceof Error ? err.message : 'Unknown agent error',
      };
    }
  };
}

const GraphStateAnnotation = Annotation.Root({
  projectId: Annotation<string>(),
  idea: Annotation<string>(),
  metadata: Annotation<ProjectState['metadata']>(),
  outputs: Annotation<Partial<Record<AgentType, Record<string, unknown>>>>({
    reducer: (a, b) => ({ ...a, ...b }),
    default: () => ({}),
  }),
  currentAgent: Annotation<AgentType | undefined>(),
  lastResult: Annotation<AgentRunResult | undefined>(),
  error: Annotation<string | undefined>(),
});

export function buildAgentGraph() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const graph: any = new StateGraph(GraphStateAnnotation);

  for (const agent of AGENT_ORDER) {
    graph.addNode(agent, runAgentNode(agent));
  }

  graph.addEdge(START, AGENT_ORDER[0]);
  for (let i = 0; i < AGENT_ORDER.length - 1; i++) {
    graph.addEdge(AGENT_ORDER[i], AGENT_ORDER[i + 1]);
  }
  graph.addEdge(AGENT_ORDER[AGENT_ORDER.length - 1], END);

  return graph.compile();
}

export async function runSingleAgent(
  agentType: AgentType,
  state: Pick<GraphState, 'projectId' | 'idea' | 'metadata' | 'outputs'>,
): Promise<AgentRunResult> {
  const result = await runAgentNode(agentType)({
    ...state,
    projectId: state.projectId,
    idea: state.idea,
    metadata: state.metadata,
    outputs: state.outputs,
  });

  if (result.error) {
    throw new Error(result.error);
  }
  if (!result.lastResult) {
    throw new Error(`Agent ${agentType} produced no result`);
  }
  return result.lastResult;
}

export function assembleBlueprint(outputs: Partial<Record<AgentType, Record<string, unknown>>>) {
  const ceo = outputs.ceo ?? {};
  const investor = outputs.investor ?? {};
  const pm = outputs.pm ?? {};
  const architect = outputs.architect ?? {};
  const frontend = outputs.frontend ?? {};
  const backend = outputs.backend ?? {};
  const qa = outputs.qa ?? {};
  const security = outputs.security ?? {};
  const devops = outputs.devops ?? {};

  const allRisks = [
    ...((ceo.businessRisks as unknown[]) ?? []),
    ...((investor.risks as unknown[]) ?? []),
    ...((security.complianceRisks as unknown[]) ?? []),
    ...((security.threatModel as { threats?: unknown[] })?.threats ?? []),
  ];

  return {
    businessStrategy: { ceo, investor },
    requirements: {
      functional: pm.functionalRequirements,
      nonFunctional: pm.nonFunctionalRequirements,
      mvpScope: pm.mvpScope,
    },
    useCases: pm.userStories ?? [],
    epics: pm.epics ?? [],
    userStories: pm.userStories ?? [],
    architecture: {
      highLevel: architect.highLevelArchitecture,
      lowLevel: architect.lowLevelArchitecture,
      microservices: architect.microservices,
      cloud: architect.cloudArchitecture,
      systemFlow: architect.systemFlow,
    },
    databaseSchema: architect.databaseDesign ?? {},
    apiDesign: architect.apiDesign ?? {},
    frontendPlan: frontend,
    backendPlan: backend,
    testingPlan: qa,
    securityReview: security,
    deploymentPlan: devops,
    risks: allRisks,
    costEstimate: {
      developmentEstimate: 'See implementation tasks in frontend/backend plans',
      infrastructureEstimate: devops.environmentSetup,
      aiProcessingNote: 'AI generation costs tracked per project run',
    },
    generatedAt: new Date().toISOString(),
  };
}
