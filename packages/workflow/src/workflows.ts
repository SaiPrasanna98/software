import { AGENT_ORDER, type AgentType } from '@ai-os/shared';
import { proxyActivities, sleep } from '@temporalio/workflow';
import type * as activities from './activities';

const { executeAgent, assembleBlueprint, updateProjectStatus } = proxyActivities<typeof activities>({
  startToCloseTimeout: '10 minutes',
  retry: {
    initialInterval: '5s',
    backoffCoefficient: 2,
    maximumAttempts: 3,
    maximumInterval: '60s',
  },
});

export interface ProjectWorkflowInput {
  projectId: string;
  startFromAgent?: AgentType;
}

export async function projectBlueprintWorkflow(input: ProjectWorkflowInput): Promise<void> {
  const { projectId, startFromAgent } = input;
  const startIndex = startFromAgent ? AGENT_ORDER.indexOf(startFromAgent) : 0;

  if (startIndex === -1) {
    throw new Error(`Invalid start agent: ${startFromAgent}`);
  }

  await updateProjectStatus(projectId, 'running');

  const agentsToRun = AGENT_ORDER.slice(startIndex);

  for (const agentType of agentsToRun) {
    await updateProjectStatus(projectId, 'running', agentType);
    await executeAgent(projectId, agentType);
    await sleep('1s');
  }

  await assembleBlueprint(projectId);
  await updateProjectStatus(projectId, 'completed');
}
