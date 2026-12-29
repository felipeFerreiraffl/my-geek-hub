# My Geek Hub

A personal tracker for geek media — **anime**, **manga**, and **games**. Bookmark
the works you follow, track your status on each one (watching, completed,
planned, paused, dropped), and attach a personal rating and review.

Works are discovered through a backend reverse proxy to the
[Tenrai API](https://api.tenrai.org/v1) (anime/manga, MyAnimeList data) and the
[RAWG API](https://rawg.io/apidocs) (games). Planned: exporting your
bookmarks/ratings as JSON.

## Status

- **Backend:** actively developed — authentication, users, bookmarks, ratings,
  and the proxy for animes, mangas (Tenrai) and games (RAWG) are implemented.
- **Frontend:** early development — design tokens, UI primitives and the auth
  screen layout are in place; no backend integration yet.

## Architecture (short version)

Two independent projects, talking over a REST API:

```
frontend/ (Next.js)  ──HTTP/JSON──▶  backend/ (Express + TypeScript)  ──▶  PostgreSQL
```

There's no monorepo tooling — `backend/` and `frontend/` each have their own
`package.json` and are run separately. Full architecture details:
[docs/architecture.md](docs/architecture.md).

## Running locally

**Prerequisites:** Node.js (LTS), a running PostgreSQL instance.

### Backend

```bash
cd backend
npm install

# create backend/.env with:
#   NODE_ENV=dev
#   PORT=8000
#   DATABASE_URL=postgres://user:password@localhost:5432/mygeekhub
#   JWT_ACCESS_SECRET=<64+ char hex string>
#   JWT_REFRESH_SECRET=<64+ char hex string>
#   JWT_ACCESS_EXP=15m
#   JWT_REFRESH_EXP=7d

npm run db:push   # sync the schema to your database
npm run dev       # starts the API on PORT (default 8000)
```

### Frontend

```bash
cd frontend
npm install
npm run dev       # starts Next.js on http://localhost:3000
```

## AI usage

> AI is used in this project for learning, guiding and reviewing. Repetitive flows already known by me is also used with AI. Architecture, design and other decisions are mine.

## Documentation

|                                  |                                                                 |
| -------------------------------- | --------------------------------------------------------------- |
| [CLAUDE.md](CLAUDE.md)           | Project guide for AI coding agents                              |
| [docs/](docs/)                   | Project overview, cross-app architecture, repo-wide conventions |
| [docs/backend/](docs/backend/)   | Backend architecture, conventions and stack                     |
| [docs/frontend/](docs/frontend/) | Frontend architecture, conventions and stack                    |
