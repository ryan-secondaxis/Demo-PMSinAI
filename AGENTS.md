# AGENTS.md

Instructions for AI coding agents and automated tooling working in this repository. This document is tool-agnostic (Cursor, Claude Code, Copilot, and similar). Project-specific detail also appears in [`CLAUDE.md`](./CLAUDE.md).

## Project

**Demo Night App (DNA)** — Next.js app for demo-night events: submissions, attendee feedback, award voting, and admin tooling.

## Prerequisites

- **Node.js** compatible with Next.js 14
- **Yarn** 1.x (`packageManager` in `package.json`)
- **Docker** (or equivalent) for local PostgreSQL and Redis — see `./start-database.sh`
- **`dotenv-cli`** globally or via project usage; local DB scripts load `.env.development.local` via `yarn env:dev`

## Commands

| Action | Command |
|--------|---------|
| Install dependencies | `yarn install` |
| Dev server (http://localhost:3000) | `yarn dev` |
| Lint | `yarn lint` |
| Production build | `yarn build` |
| Start production server | `yarn start` |
| Push Prisma schema (no migration file) | `yarn db:push` |
| Migrate DB (dev) | `yarn db:migrate` |
| Create migration only | `yarn db:migrate:create` |
| Deploy migrations (CI/prod style) | `yarn db:migrate:deploy` |
| Seed database | `yarn db:seed` |
| Prisma Studio | `yarn db:studio` |

Start databases before Prisma commands:

```bash
./start-database.sh
```

Local seed includes a **`test@example.com`** account for manual testing.

## Architecture

| Layer | Location |
|-------|----------|
| App Router (pages, layouts, route groups) | `src/app/` |
| tRPC API surface | `src/server/api/` (routers under `routers/`) |
| Auth (NextAuth) | `src/server/auth.ts` |
| Prisma client | `src/server/db.ts` |
| Shared UI | `src/components/` (`ui/` = shadcn primitives) |
| Schema & migrations | `prisma/` |

**Stack:** Next.js 14 (App Router), PostgreSQL + Prisma, tRPC, Redis/Vercel KV, NextAuth (Google OAuth), Tailwind + shadcn/ui, TanStack Query via tRPC.

### Route groups (under `src/app/`)

- `(attendee)/` — attendee event experience  
- `(demoist)/` — presenter-facing flows  
- `(submission)/` — demo submission  
- `admin/` — event administration  
- `hall-of-fame/` — past winners  
- `api/` — Next.js API routes (tRPC, NextAuth)

### API conventions

- Implement procedures in `src/server/api/routers/`.
- Use **`publicProcedure`** for unauthenticated access; **`protectedProcedure`** when a session is required.
- Validate inputs with **Zod** on every procedure.

### Domain models (Prisma)

Core entities include **Event**, **Demo**, **Submission**, **Attendee**, **Award**, **Feedback**, and **Vote**. Read `prisma/schema.prisma` before assuming fields or relations.

## Configuration & secrets

- **Env template:** `.env.example` — never commit real secrets; keep it documentation-only for new variables.
- **Runtime validation:** `src/env.js` — add new variables here when introducing env usage (per `.env.example` comments).
- **Local overrides:** `.env.development.local` (gitignored) for developer machines.

## Conventions for agents

1. **Imports:** Use the **`~/`** path alias (see `tsconfig.json`).
2. **UI:** Match existing patterns in `src/components/ui/` and app pages; prefer composition over one-off styling systems.
3. **Database changes:** Prefer **`yarn db:migrate`** (or `db:migrate:create` when appropriate) so the repo keeps migration history. Use `db:push` only when the team explicitly wants schema sync without migrations.
4. **Scope:** Change only what the task requires; avoid drive-by refactors and unrelated files.
5. **Verification:** After substantive edits, run **`yarn lint`**. Use **`yarn build`** when changes touch types, env, or build-critical paths. There is no dedicated `yarn test` script in this repo.

## Product flow (context)

1. **Pre-event:** Admins configure events; demos go through submission and approval.  
2. **Live event:** Attendees submit feedback; voting runs for awards.  
3. **Post-event:** Results and hall-of-fame style views.

When behavior is ambiguous, infer intent from existing routers and pages rather than inventing new product rules.
