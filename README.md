# AI Software Company Operating System

A multi-agent AI platform that simulates a full software company. Submit a raw business idea and watch 9 specialized AI agents collaborate to produce a complete, implementation-ready project blueprint.

## Architecture

```
Next.js (web) → NestJS (api) → Temporal (workflow) → LangGraph (agents)
                     ↓
        PostgreSQL · Redis · Qdrant · MinIO
```

## Agent Pipeline

**CEO** → **Investor** → **PM** → **Architect** → **Frontend Dev** → **Backend Dev** → **QA** → **Security** → **DevOps** → **Blueprint**

## Quick Start

### Prerequisites

- Node.js 20+
- Docker & Docker Compose
- Groq API key (or OpenRouter/OpenAI)

### 1. Start Infrastructure

```bash
npm run docker:up
```

This starts PostgreSQL, Redis, Qdrant, MinIO, and Temporal.

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env — set GROQ_API_KEY at minimum
```

### 3. Install & Build

```bash
npm install
npm run build
```

### 4. Run Services

```bash
# Terminal 1 — API
npm run dev:api

# Terminal 2 — Web
npm run dev:web

# Terminal 3 — Temporal Worker
npm run dev:worker
```

Open [http://localhost:3000](http://localhost:3000)

## Features

- User authentication (JWT)
- Project creation with rich idea input
- 9-agent sequential workflow via Temporal + LangGraph
- Real-time workflow progress tracking
- Agent output versioning
- Cost/token tracking per AI run
- Error retry for failed workflows
- Export as PDF, Markdown, Jira CSV

## Project Structure

```
apps/
  api/          NestJS REST API
  web/          Next.js frontend
packages/
  agents/       LangGraph agent definitions
  workflow/     Temporal workflows & worker
  shared/       Types, schemas, constants
docs/
  spec.md       Product specification
  design.md     Architecture design
  tasks.md      Implementation tasks
infra/
  docker-compose.yml
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| POST | /api/projects/:id/start | Start workflow |
| POST | /api/projects/:id/retry | Retry failed workflow |
| GET | /api/projects/:id/timeline | Agent timeline |
| GET | /api/projects/:id/blueprint | Final blueprint |
| GET | /api/projects/:id/export/pdf | Export PDF |

## Tech Stack

- **Frontend:** Next.js 15, TypeScript, Tailwind CSS
- **Backend:** NestJS, TypeORM, PostgreSQL
- **Agents:** LangGraph JS, Groq/OpenRouter/OpenAI
- **Workflow:** Temporal
- **Storage:** MinIO (S3-compatible), Qdrant, Redis

## Documentation

- [Specification](docs/spec.md)
- [Design](docs/design.md)
- [Tasks](docs/tasks.md)

## License

MIT
