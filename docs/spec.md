# AI Software Company Operating System — Specification

## 1. Overview

A multi-agent AI platform that simulates a full software company. Users submit a raw business/software idea; the system orchestrates specialized AI agents that collaborate sequentially (with review loops) to produce a complete, implementation-ready project blueprint.

## 2. Goals

- Convert unstructured ideas into structured product blueprints
- Simulate realistic company roles: CEO → Investor → PM → Architect → Dev → QA → Security → DevOps
- Persist full project history with versioned agent outputs
- Track AI cost/tokens per run
- Export deliverables as PDF, Markdown, and Jira CSV

## 3. Non-Goals (MVP)

- Actual code generation and deployment to production
- Kubernetes production deployment (planned later)
- Real-time agent debate UI (MVP uses sequential pipeline with optional review notes)
- Multi-tenant billing/subscriptions

## 4. User Personas

| Persona | Need |
|---------|------|
| Founder | Validate idea, get investor-ready docs |
| Product Manager | Requirements, user stories, roadmap |
| Engineering Lead | Architecture, API design, dev plans |
| Consultant | Exportable client deliverables |

## 5. Functional Requirements

### FR-1 Authentication
- Email/password registration and login
- JWT access + refresh tokens
- Session stored in Redis
- Protected API routes and dashboard

### FR-2 Project Creation
- Form: title, description (raw idea), industry, target audience, budget range, timeline
- Optional: tech preferences, compliance requirements
- Creates project in `draft` state

### FR-3 Multi-Agent Workflow
Sequential pipeline with handoff:

```
User Idea → CEO → Investor → PM → Architect → Frontend Dev → Backend Dev → QA → Security → DevOps → Blueprint
```

Each agent:
- Receives prior agent outputs + project context (RAG from Qdrant)
- Produces structured JSON output per schema
- Stores output with version number
- Emits workflow event to Temporal

### FR-4 Agent Collaboration
- Each agent output is appended to shared project context
- Downstream agents reference upstream outputs explicitly
- Optional `reviewNotes` field for cross-agent feedback (Security can flag PM items)

### FR-5 Project Dashboard
- List all user projects with status badges
- Per-project: workflow progress, agent timeline, token/cost summary
- Real-time status via polling (WebSocket later)

### FR-6 Project History
- Full audit trail of agent runs
- Re-run individual agents (creates new version)
- Compare versions side-by-side

### FR-7 Agent Output Versioning
- Each agent output: `{ agentType, version, content, tokensUsed, costUsd, createdAt }`
- Latest version used for downstream; history preserved

### FR-8 Export
- **PDF**: Full blueprint document
- **Markdown**: Structured sections per agent
- **Jira CSV**: Epics, stories, acceptance criteria from PM agent

### FR-9 Cost/Token Tracking
- Per-agent and per-project totals
- Provider breakdown (Groq, OpenRouter, OpenAI)
- Stored in `ai_runs` table

### FR-10 Workflow Resilience
- Temporal manages retries (exponential backoff, max 3)
- Failed step surfaces error in dashboard
- Manual retry from last failed agent
- Status: `draft | running | paused | failed | completed`

## 6. Agent Specifications

### CEO Agent
**Input:** Raw idea, industry, audience  
**Output:** `{ vision, targetMarket, businessGoals, revenueModel, competitiveAdvantage, businessRisks[] }`

### Investor Agent
**Input:** CEO output + idea  
**Output:** `{ marketPotential, startupScore, fundingReadiness, monetizationQuality, scalability, risks[], recommendation }`

### Product Manager Agent
**Input:** CEO + Investor outputs  
**Output:** `{ functionalRequirements[], nonFunctionalRequirements[], mvpScope, epics[], userStories[], acceptanceCriteria[], roadmap[] }`

### Solution Architect Agent
**Input:** PM output  
**Output:** `{ highLevelArchitecture, lowLevelArchitecture, microservices[], apiDesign, databaseDesign, cloudArchitecture, systemFlow }`

### Frontend Developer Agent
**Input:** Architect + PM outputs  
**Output:** `{ modulePlan, pageStructure[], components[], routes[], stateManagement, implementationTasks[] }`

### Backend Developer Agent
**Input:** Architect + PM outputs  
**Output:** `{ servicePlan, apiEndpoints[], businessLogic, authFlow, databaseInteraction, integrationTasks[] }`

### QA Agent
**Input:** PM + Frontend + Backend outputs  
**Output:** `{ testStrategy, manualTestCases[], automationTestCases[], edgeCases[], regressionPlan, bugReportFormat }`

### Security Agent
**Input:** All prior technical outputs  
**Output:** `{ authReview, authorizationReview, apiSecurity, dataPrivacy, secretsManagement, complianceRisks[], threatModel }`

### DevOps Agent
**Input:** Architect + Security outputs  
**Output:** `{ dockerSetup, cicdPipeline, environmentSetup, deploymentPlan, monitoringPlan, loggingPlan, rollbackStrategy }`

## 7. Final Blueprint Assembly

Aggregates all agent outputs into:

- Business strategy
- Requirements & use cases
- Epics & user stories
- Architecture & database schema
- API design
- Frontend & backend plans
- Testing & security review
- Deployment plan
- Consolidated risks
- Cost estimate (AI + infra guidance)

## 8. Data Storage

| Store | Responsibility |
|-------|----------------|
| PostgreSQL | Users, projects, agent outputs, versions, audit, ai_runs |
| Qdrant | Embeddings, agent memory, RAG patterns |
| Redis | Sessions, workflow cache, job status |
| Temporal | Long-running workflows, retries |
| S3/R2/MinIO | PDF, Markdown, diagrams, exports |

## 9. Tech Stack

- Frontend: Next.js 15, TypeScript, Tailwind, shadcn/ui
- Backend: NestJS, TypeORM, PostgreSQL
- Agents: LangGraph JS
- Workflow: Temporal
- AI: Groq (primary), OpenRouter, OpenAI/Claude (optional)
- Observability: LangSmith, OpenTelemetry

## 10. Success Criteria

- User can register, create project, run full pipeline, view dashboard
- All 9 agents execute in order with persisted outputs
- Export PDF/Markdown/Jira CSV works
- Failed agent can be retried
- Token/cost tracked per run

## 11. Open Questions

1. Should Investor agent block pipeline if score < threshold? (MVP: advisory only)
2. Max idea length? (MVP: 10,000 chars)
3. Concurrent projects per user? (MVP: 5)
