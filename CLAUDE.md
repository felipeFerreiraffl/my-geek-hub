# CLAUDE.md

Guidance for AI agents (and humans) working in this repository.

## What this project is

**My Geek Hub** is a personal tracker for geek media — anime, manga, and games. Users
bookmark works with a personal status (watching, completed, planned, paused, dropped),
attach a personal rating/review, and (planned) export their data as JSON. Users
search and discover works through a backend reverse proxy to the **Tenrai API**
(anime/manga, MyAnimeList data, Jikan-compatible) and the **RAWG API** (games).

## Repository layout

This is **not** a monorepo/workspace — `backend/` and `frontend/` are two independent
Node.js projects, each with its own `package.json` and lockfile. The root `package.json`
only installs `zod`, the single copy used by `shared/` and the apps.

```
my-geek-hub/
├── backend/    Express + TypeScript REST API (actively developed)
├── frontend/   Next.js app (early stage — styles, UI primitives, auth screen)
├── shared/     Zod schemas & types used by both apps (imported as `@shared/*`)
├── docs/       Hand-maintained architecture & convention docs (see below)
└── .planning/  GSD workflow artifacts, incl. an automated codebase snapshot
```

- `backend/` has its own [CLAUDE.md](backend/CLAUDE.md) with backend-specific rules.
- `frontend/` is in early development. Follow the structure and patterns in
  [docs/frontend/](docs/frontend/) (thin pages → screens → UI primitives, screen
  `helpers/`); ask before introducing a new top-level folder or pattern.
- `.planning/codebase/` is a point-in-time automated analysis (stack, architecture,
  conventions, concerns). It is **not** hand-maintained — treat `docs/` as the
  source of truth and `.planning/` as historical/reference context.

## Documentation map

| Topic                                          | Location                                                       |
| ---------------------------------------------- | -------------------------------------------------------------- |
| Project purpose & domain                       | [docs/overview.md](docs/overview.md)                           |
| Cross-app architecture, proxy, AI tooling      | [docs/architecture.md](docs/architecture.md)                   |
| Repo-wide conventions (language, git, secrets) | [docs/convention.md](docs/convention.md)                       |
| Backend folder structure & layering            | [docs/backend/architecture.md](docs/backend/architecture.md)   |
| Backend naming, file creation & code patterns  | [docs/backend/convention.md](docs/backend/convention.md)       |
| Backend stack, scripts & env vars              | [docs/backend/stack.md](docs/backend/stack.md)                 |
| Frontend folder structure & screens            | [docs/frontend/architecture.md](docs/frontend/architecture.md) |
| Frontend naming, file creation & code patterns | [docs/frontend/convention.md](docs/frontend/convention.md)     |
| Frontend requests: `fetchApi` & services       | [docs/frontend/services.md](docs/frontend/services.md)         |
| Frontend stack & scripts                       | [docs/frontend/stack.md](docs/frontend/stack.md)               |

## Tech stack at a glance

- **Language:** TypeScript everywhere, ESM modules.
- **Backend:** Express 5, Drizzle ORM + PostgreSQL, JWT auth via `jose`, `bcryptjs`
  for hashing, `zod` for validation, `pino` for logging, `helmet` for security headers.
- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4, `motion`,
  Phosphor icons — early stage.

## Working conventions

- **Language:** all code, comments, commit messages, and documentation are in
  English, regardless of the language used to discuss the work.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).
- **Branches:** `feature/<scope>` → `develop` → `main`.
- **Backend layering:** keep the `routes → controller → service → db` separation for
  any new feature; don't collapse layers. See
  [docs/backend/architecture.md](docs/backend/architecture.md).
- **Imports:** use the `@/*` path alias over relative paths. In the backend, ESM
  requires the `.js` extension even on `.ts` source files; the frontend imports
  without extensions (the bundler resolves them).
- Before writing backend code, check
  [docs/backend/convention.md](docs/backend/convention.md) for naming, error
  handling, and logging patterns already in use.
- Before writing frontend code, check
  [docs/frontend/convention.md](docs/frontend/convention.md). Screen components
  only hold markup: screen-only constants, types, utils and hooks go in
  `components/screens/<Screen>/helpers/`, and move to the global folders on
  their second use.
- Code shared by both apps goes in the root `shared/` folder (plain source, imported
  via `@shared/*`) — only contracts the frontend also needs, never DB/Drizzle types.
  Don't introduce a monorepo tool (workspaces, Turborepo, etc.) or turn `shared/` into
  a package without checking with the maintainer first.
