# CLAUDE.md

This file provides guidance to Claude Code when working with this repository.

<!--
  This file was created by /claudecraft init.
  
  TO COMPLETE SETUP:
  1. Fill in the sections below with your project specifics
  2. Remove these HTML comment instructions when done
  
  The skills in .claude/skills/ are ready to use:
  - /skill-builder, /reflect, /finalize, /project
-->

## Project Overview

<!-- Describe your project in 2-3 sentences -->

- **Stack**: <!-- e.g., Node.js + Express + PostgreSQL -->
- **Package Manager**: <!-- e.g., npm, yarn, pnpm -->

## Repository Structure

```
<!-- Document your project structure -->
```

## Key Conventions

### Imports

<!-- Document your import conventions -->
<!-- e.g., Use @/ for absolute imports, shared types from @company/contracts -->

### Patterns

<!-- Document your architectural patterns -->
<!-- e.g., Thin controllers, thick services -->
<!-- e.g., Error handling approach -->

### File Organization

<!-- Document how files should be organized -->
<!-- e.g., By feature, by domain, by layer -->

## Critical Areas

<!--
  Define your project's high-risk areas for the finalize skill.
  These areas get extra scrutiny during code review.
-->

| Area | What to Watch For |
|------|-------------------|
| <!-- e.g., Authentication --> | <!-- e.g., Token handling, session management --> |
| <!-- e.g., Data Pipelines --> | <!-- e.g., Idempotency, deduplication, ordering --> |

## Skills

Core skills from claudecraft (included by default):

| Skill | Purpose |
|-------|---------|
| skill-builder | Create, improve, audit, upgrade skills |
| reflect | Extract learnings, update project knowledge |
| finalize | Pre-commit: bugs, consistency, green checks |
| project | Changelog and release management |
| audit | Multi-phase audit pipeline (AC, architecture, skill compliance) |

Additional skills available via `/claudecraft add <skill> <path>`:

| Skill | Category | Purpose |
|-------|----------|---------|
| jira | integrations | JIRA bidirectional sync (markdown ↔ JIRA) |
| dotnet-api | backend | .NET 10 API expert (VSA, Minimal APIs, Result pattern, OpenAPI) |
| dotnet-monorepo | backend | .NET monorepo orchestration with Aspire (init, add, run, deploy) |
| js-monorepo | frontend | JS/TS monorepo setup (pnpm, Turborepo, shared packages) |
| nextjs-data | frontend | Next.js App Router SSR + React Query data layer |
| react-ui | frontend | React components with shadcn/ui, React Hook Form, Zod |
| arch | domain | Architecture documentation lifecycle management |
| whitelist | utilities | Global permission whitelist manager |

<!-- Add project-specific skills below as you create them -->

## Documentation

- `.claude/reflections/index.md` - Accumulated learnings
- `.claude/skills/*/SKILL.md` - Skill definitions

<!-- Add links to other important documentation -->
