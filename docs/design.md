# AI Software Company OS — Design

## Architecture Overview

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│  Next.js    │────▶│  NestJS API │────▶│  Temporal    │
│  (web)      │◀────│  (api)      │◀────│  Worker      │
└─────────────┘     └──────┬──────┘     └──────┬───────┘
                           │                    │
              ┌────────────┼────────────┐       │
              ▼            ▼            ▼       ▼
         PostgreSQL    Redis       Qdrant   LangGraph
              │                              Agents
              ▼
           MinIO/R2 (exports)
```

## Monorepo Structure

```
ai-software-company-os/
├── apps/
│   ├── api/          # NestJS REST API
│   └── web/          # Next.js frontend
├── packages/
│   ├── agents/       # LangGraph agent definitions
│   ├── workflow/     # Temporal workflows & activities
│   └── shared/       # Types, schemas, constants
├── infra/
│   └── docker-compose.yml
└── docs/
```

## Database Schema (PostgreSQL)

### users
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| email | VARCHAR UNIQUE | |
| password_hash | VARCHAR | bcrypt |
| name | VARCHAR | |
| created_at | TIMESTAMPTZ | |

### projects
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| user_id | UUID FK | |
| title | VARCHAR | |
| description | TEXT | raw idea |
| industry | VARCHAR | |
| target_audience | VARCHAR | |
| budget_range | VARCHAR | |
| timeline | VARCHAR | |
| status | ENUM | draft/running/paused/failed/completed |
| current_agent | VARCHAR | nullable |
| blueprint | JSONB | assembled final output |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### agent_outputs
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| project_id | UUID FK | |
| agent_type | VARCHAR | ceo, investor, ... |
| version | INT | per agent per project |
| content | JSONB | structured output |
| status | ENUM | pending/running/completed/failed |
| error_message | TEXT | nullable |
| created_at | TIMESTAMPTZ | |

### ai_runs
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| project_id | UUID FK | |
| agent_output_id | UUID FK | |
| provider | VARCHAR | groq, openrouter, openai |
| model | VARCHAR | |
| prompt_tokens | INT | |
| completion_tokens | INT | |
| total_tokens | INT | |
| cost_usd | DECIMAL | |
| duration_ms | INT | |
| created_at | TIMESTAMPTZ | |

### workflow_runs
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| project_id | UUID FK | |
| temporal_workflow_id | VARCHAR | |
| status | ENUM | |
| started_at | TIMESTAMPTZ | |
| completed_at | TIMESTAMPTZ | |

### audit_logs
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| user_id | UUID FK | |
| project_id | UUID FK | nullable |
| action | VARCHAR | |
| metadata | JSONB | |
| created_at | TIMESTAMPTZ | |

## API Endpoints

### Auth
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET /auth/me`

### Projects
- `GET /projects`
- `POST /projects`
- `GET /projects/:id`
- `PATCH /projects/:id`
- `DELETE /projects/:id`
- `POST /projects/:id/start` — start workflow
- `POST /projects/:id/retry` — retry failed agent
- `GET /projects/:id/outputs` — all agent outputs
- `GET /projects/:id/outputs/:agentType` — versioned history
- `GET /projects/:id/blueprint`
- `GET /projects/:id/costs`

### Exports
- `GET /projects/:id/export/pdf`
- `GET /projects/:id/export/markdown`
- `GET /projects/:id/export/jira-csv`

### Workflow
- `GET /projects/:id/workflow/status`

## LangGraph Agent Pipeline

Each agent is a LangGraph node:

```typescript
StateGraph<ProjectState>({
  projectId, idea, context[], outputs: Record<AgentType, AgentOutput>
})
```

Nodes: `ceo → investor → pm → architect → frontend → backend → qa → security → devops → assemble`

Each node:
1. Load RAG context from Qdrant
2. Build prompt with upstream outputs
3. Call LLM (Groq/OpenRouter)
4. Parse JSON response (Zod validation)
5. Persist to PostgreSQL
6. Embed output to Qdrant
7. Return updated state

## Temporal Workflow

```typescript
async function projectBlueprintWorkflow(projectId: string) {
  const agents = AGENT_ORDER;
  for (const agent of agents) {
    await executeAgentActivity({ projectId, agentType: agent });
  }
  await assembleBlueprintActivity({ projectId });
}
```

Activities call LangGraph package. Retry policy: 3 attempts, exponential backoff.

## Frontend Pages

| Route | Purpose |
|-------|---------|
| `/` | Landing |
| `/login`, `/register` | Auth |
| `/dashboard` | Project list |
| `/projects/new` | Create project |
| `/projects/[id]` | Project detail + workflow progress |
| `/projects/[id]/blueprint` | Final blueprint viewer |
| `/projects/[id]/exports` | Download exports |

## Export Generation

- **Markdown**: Template engine concatenates agent sections
- **PDF**: Puppeteer renders Markdown HTML
- **Jira CSV**: PM epics/stories → CSV with columns: Summary, Description, Issue Type, Epic Link, Acceptance Criteria

## Environment Variables

See `.env.example` in repo root.

## Security

- JWT in httpOnly cookies (web) or Authorization header
- Rate limiting on auth and workflow start
- API keys server-side only
- Input sanitization on idea text
