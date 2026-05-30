import { Connection, Client } from '@temporalio/client';
import { NativeConnection, Worker } from '@temporalio/worker';
import * as activities from './activities';
import { projectBlueprintWorkflow } from './workflows';

const TASK_QUEUE = process.env.TEMPORAL_TASK_QUEUE ?? 'aios-workflows';

export async function createTemporalClient(): Promise<Client> {
  const connection = await Connection.connect({
    address: process.env.TEMPORAL_ADDRESS ?? 'localhost:7233',
  });
  return new Client({ connection, namespace: process.env.TEMPORAL_NAMESPACE ?? 'default' });
}

export async function startProjectWorkflow(
  client: Client,
  projectId: string,
  startFromAgent?: string,
): Promise<string> {
  const workflowId = `project-${projectId}-${Date.now()}`;
  await client.workflow.start(projectBlueprintWorkflow, {
    taskQueue: TASK_QUEUE,
    workflowId,
    args: [{ projectId, startFromAgent: startFromAgent as never }],
  });
  return workflowId;
}

export async function runWorker(): Promise<void> {
  const connection = await NativeConnection.connect({
    address: process.env.TEMPORAL_ADDRESS ?? 'localhost:7233',
  });

  const worker = await Worker.create({
    connection,
    namespace: process.env.TEMPORAL_NAMESPACE ?? 'default',
    taskQueue: TASK_QUEUE,
    workflowsPath: require.resolve('./workflows'),
    activities,
  });

  console.log(`Temporal worker started on queue: ${TASK_QUEUE}`);
  await worker.run();
}

export { projectBlueprintWorkflow, TASK_QUEUE };
