import { Pool } from 'pg';
import { runSingleAgent, assembleBlueprint as buildBlueprint } from '@ai-os/agents';
import { AGENT_ORDER, type AgentType, type ProjectStatus } from '@ai-os/shared';

let pool: Pool;

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return pool;
}

export async function updateProjectStatus(
  projectId: string,
  status: ProjectStatus,
  currentAgent?: AgentType,
): Promise<void> {
  const db = getPool();
  await db.query(
    `UPDATE projects SET status = $1, current_agent = $2, updated_at = NOW() WHERE id = $3`,
    [status, currentAgent ?? null, projectId],
  );
}

export async function executeAgent(projectId: string, agentType: AgentType): Promise<void> {
  const db = getPool();

  const projectResult = await db.query(
    `SELECT id, title, description, industry, target_audience, budget_range, timeline FROM projects WHERE id = $1`,
    [projectId],
  );
  if (projectResult.rows.length === 0) {
    throw new Error(`Project ${projectId} not found`);
  }
  const project = projectResult.rows[0];

  const outputsResult = await db.query(
    `SELECT DISTINCT ON (agent_type) agent_type, content, version
     FROM agent_outputs
     WHERE project_id = $1 AND status = 'completed'
     ORDER BY agent_type, version DESC`,
    [projectId],
  );

  const outputs: Record<string, Record<string, unknown>> = {};
  for (const row of outputsResult.rows) {
    outputs[row.agent_type] = row.content;
  }

  const versionResult = await db.query(
    `SELECT COALESCE(MAX(version), 0) + 1 AS next_version FROM agent_outputs WHERE project_id = $1 AND agent_type = $2`,
    [projectId, agentType],
  );
  const version = versionResult.rows[0].next_version;

  const outputInsert = await db.query(
    `INSERT INTO agent_outputs (project_id, agent_type, version, content, status)
     VALUES ($1, $2, $3, '{}', 'running') RETURNING id`,
    [projectId, agentType, version],
  );
  const outputId = outputInsert.rows[0].id;

  try {
    const result = await runSingleAgent(agentType, {
      projectId,
      idea: project.description,
      metadata: {
        title: project.title,
        industry: project.industry,
        targetAudience: project.target_audience,
        budgetRange: project.budget_range,
        timeline: project.timeline,
      },
      outputs: outputs as Partial<Record<AgentType, Record<string, unknown>>>,
    });

    await db.query(
      `UPDATE agent_outputs SET content = $1, status = 'completed' WHERE id = $2`,
      [JSON.stringify(result.content), outputId],
    );

    await db.query(
      `INSERT INTO ai_runs (project_id, agent_output_id, provider, model, prompt_tokens, completion_tokens, total_tokens, cost_usd, duration_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        projectId,
        outputId,
        result.llmResult.provider,
        result.llmResult.model,
        result.llmResult.promptTokens,
        result.llmResult.completionTokens,
        result.llmResult.totalTokens,
        result.costUsd,
        result.llmResult.durationMs,
      ],
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Agent execution failed';
    await db.query(
      `UPDATE agent_outputs SET status = 'failed', error_message = $1 WHERE id = $2`,
      [message, outputId],
    );
    await db.query(`UPDATE projects SET status = 'failed', current_agent = $1, updated_at = NOW() WHERE id = $2`, [
      agentType,
      projectId,
    ]);
    throw err;
  }
}

export async function assembleBlueprint(projectId: string): Promise<void> {
  const db = getPool();

  const outputsResult = await db.query(
    `SELECT DISTINCT ON (agent_type) agent_type, content
     FROM agent_outputs
     WHERE project_id = $1 AND status = 'completed'
     ORDER BY agent_type, version DESC`,
    [projectId],
  );

  const outputs: Partial<Record<AgentType, Record<string, unknown>>> = {};
  for (const row of outputsResult.rows) {
    outputs[row.agent_type as AgentType] = row.content;
  }

  const missing = AGENT_ORDER.filter((a) => !outputs[a]);
  if (missing.length > 0) {
    throw new Error(`Missing agent outputs: ${missing.join(', ')}`);
  }

  const blueprint = buildBlueprint(outputs);

  await db.query(`UPDATE projects SET blueprint = $1, updated_at = NOW() WHERE id = $2`, [
    JSON.stringify(blueprint),
    projectId,
  ]);
}

export { executeAgent as default };
