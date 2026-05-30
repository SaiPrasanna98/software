# EMTA Metadata

| Field | Value |
|-------|-------|
| **Project Name** | AI Software Company Operating System |
| **Slug** | ai-software-company-os |
| **Version** | 0.1.0 |
| **Created** | 2026-05-29 |
| **Author** | AI-assisted build |
| **Description** | Multi-agent AI platform simulating a software company to convert ideas into product blueprints |
| **License** | MIT |
| **Repository** | ai-software-company-os |
| **Stack** | Next.js, NestJS, LangGraph, Temporal, PostgreSQL, Qdrant, Redis, MinIO |
| **AI Providers** | Groq Cloud, OpenRouter, OpenAI/Claude (optional) |
| **Observability** | LangSmith, OpenTelemetry |
| **Status** | MVP in development |
| **Docs** | docs/spec.md, docs/design.md, docs/tasks.md |

## Module Map

| Module | Path | Purpose |
|--------|------|---------|
| Web | apps/web | Next.js frontend |
| API | apps/api | NestJS REST backend |
| Agents | packages/agents | LangGraph agent pipeline |
| Workflow | packages/workflow | Temporal workflows |
| Shared | packages/shared | Types and schemas |

## Agent Registry

| Agent | ID | Order |
|-------|-----|-------|
| CEO | ceo | 1 |
| Investor | investor | 2 |
| Product Manager | pm | 3 |
| Solution Architect | architect | 4 |
| Frontend Developer | frontend | 5 |
| Backend Developer | backend | 6 |
| QA | qa | 7 |
| Security | security | 8 |
| DevOps | devops | 9 |
