---
name: shared-schema
description: Creates or updates Zod schemas in the root shared/ folder from the backend's Drizzle tables (users, auth, bookmarks, ratings...), for the frontend and, when needed, the backend. Works in three phases — read the tables, propose candidates and stop for the user's choices, then implement only what was confirmed. Use when the user asks to create, derive, review, or standardize shared Zod schemas, payload/input schemas, or form contracts for the project's own entities, or invokes /shared-schema. Not for external API responses (Tenrai, RAWG), which belong to proxy-route.
argument-hint: [scope, e.g. auth | bookmark | rating | user]
---

# shared-schema

Turns the backend's Drizzle tables into Zod contracts in `shared/schemas/`.

The phases run in order: **1. Read → 2. Propose and STOP → 3. Implement**. Don't create
or edit any project file before the user has answered Phase 2, even when the right
answer looks obvious.

If a scope was given as an argument, limit all phases to it. Otherwise cover every table.

Talk to the user in the language they are using. Code and comments are in English.

## Phase 1: Read

Read the current files every time; don't rely on what this skill or memory says about them.

1. `backend/src/db/drizzle/schemas/*.ts` and `relations.ts`: columns, enums, nullability,
   defaults, unique indexes, `check` constraints.
2. When a table doesn't make the contract clear, its surroundings:
   - `backend/src/types/db.types.ts`: request body and params types
   - `backend/src/api/<scope>/*.controller.ts` and `*.service.ts`: what is really read
     from `req.body` and sent through `successRes`
   - `backend/src/middlewares/validation.middleware.ts`: rules already enforced
   - `backend/src/constants/numbers.ts`: limits such as the rating range
3. `shared/schemas/*.schema.ts`: what already exists, to reuse and to audit (below).
4. The consumers: `grep -rn "@shared/" backend/src frontend/src`.

Sort every object found into one of these:

| Class | Typical content | Default |
|---|---|---|
| Enum / primitive | `pgEnum` values, a field rule reused by several schemas | Candidate |
| Payload / input | Body the client sends (login, create bookmark) | Candidate |
| Response entity | Row as the client receives it, without secrets | Candidate |
| Backend-only | Token hashes, password hash, JWT/env data, `Role`, `relations()`, indexes | Not a candidate; say why |

Traps when going from a table to a contract:

- **A table is not a contract.** Never put `password` or `tokenHash` in a response
  schema. Server-generated fields (`id`, `createdAt`, `updatedAt`) don't go in payloads.
  A `userId` the server could take from the token is a question for Phase 2.
- **Dates arrive as strings.** A Drizzle `timestamp` is a `Date` in the backend but an
  ISO string in the JSON response: use `z.iso.datetime()`, not `z.date()`.
- **Nullable is not optional.** A column without `.notNull()` is `.nullable()` in a
  response. In a payload, it is `.optional()` if the client may leave it out.
- **Table and code can disagree** (e.g. `title` is `notNull` in the table but optional in
  the request type). Report it in Phase 2 instead of picking a side.

### Audit of existing files

For each existing file in scope, compare it with the Phase 3 pattern and with the tables.
List the deviations and every file that imports the affected exports. Don't fix anything
yet. If it already follows the pattern, say so and list its consumers.

`response.schema.ts`, `tenrai/` and `rawg/` are outside the audit unless the user asks:
the first is the generic envelope, the others mirror external APIs.

## Phase 2: Propose and STOP

First, show a summary in the reply:

1. **Candidates**, one table per suggested file:

   | Schema | Kind | Fields | Source | Notes |
   |---|---|---|---|---|

2. **Not candidates**, one line each with the reason.
3. **Existing files**: conforming or not, deviations, affected files.
4. **Extra methods**: every Zod method that changes behavior beyond the type and its
   basic limits, e.g. `strictObject`, `.trim()`, `.refine()`, `.default()`, `.coerce`,
   `.transform()`, with the reason for each. Without approval, leave it out.
   Plain `.optional()`, `.nullable()`, `.min()`, `.max()`, `.int()` that mirror an
   existing rule don't need approval. A limit found nowhere in the backend does.

Then ask with `AskUserQuestion`, always as alternatives with the recommended one first.
The user may see only the question dialog, so each question names the schemas or files it
is about. The tool takes 4 questions of 2–4 options per call; make further calls if
needed. Ask only what is still open:

- **Which schemas to create** (`multiSelect`)
- **File name**, if the user didn't give one: suggest 2–3, singular, named after the
  scope (`bookmark.schema.ts`)
- **Schema names**, when more than one is reasonable (`LoginSchema` / `SignInSchema`)
- **Existing file off the pattern**: adjust it and its consumers / adjust only the file
  where exports stay compatible / leave as is
- **Backend adoption**: only create in `shared/`, or also replace the duplicated backend
  types and validation
- Extra methods and table/code mismatches found above

Wait for the answers. If one opens a new doubt, ask again before Phase 3. A schema the
user didn't confirm is not created.

## Phase 3: Implement

Write only what was confirmed, in `shared/schemas/<scope>.schema.ts`.

### Order inside the file

1. Enums, separate types and primitives
2. Main schemas
3. `z.infer` types, all together below the schemas

```ts
import { z } from "zod";

export const BookmarkStatusSchema = z.enum([
  "IN_PROGRESS",
  "COMPLETED",
  "PLANNED",
  "PAUSED",
  "DROPPED",
]);

export const BookmarkStatusUpdateSchema = z.object({
  status: BookmarkStatusSchema,
});

export type BookmarkStatus = z.infer<typeof BookmarkStatusSchema>;
export type BookmarkStatusUpdate = z.infer<typeof BookmarkStatusUpdateSchema>;
```

### Groups

Only when one file holds clearly separate contracts (login, register, refresh), repeat
the **whole chain per group**, each opened by a comment. Finish one group before starting
the next. Pieces used by several groups come first, in their own group.

```ts
import { z } from "zod";
import { emailSchema, passwordSchema, usernameSchema } from "./user.schema";

// Login
export const LoginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export type Login = z.infer<typeof LoginSchema>;

// Register
export const RegisterSchema = z.object({
  username: usernameSchema.optional(),
  email: emailSchema,
  password: passwordSchema,
});

export type Register = z.infer<typeof RegisterSchema>;
```

Don't add group comments to a file with a single group.

### Rules

- Objects and enums: PascalCase with the `Schema` suffix, payloads included. Single-field
  primitives: camelCase with the same suffix (`emailSchema`).
- Main schemas use `z.object`. Keys are camelCase, same as the Drizzle properties, so no
  `transform()`.
- The inferred type has the schema's name without `Schema`.
- Reuse existing primitives instead of repeating a rule.
- Imports between shared files are relative and without extension (`./user.schema`):
  Turbopack doesn't resolve `.js` to a `.ts` file. Nothing in `shared/` imports from
  `backend/`, `frontend/` or Drizzle.
- No barrel files, no new dependencies.
- Don't wrap entities in the `{ success, status, message, data }` envelope; consumers use
  `apiResponse(...)` from `response.schema.ts`.
- Comments only for a non-obvious reason, besides the group ones.

Update consumers only as far as the user agreed. The backend imports
`@shared/schemas/<scope>.schema.js`; the frontend, the same path without extension.

### Verify

1. `npx tsc --noEmit` in `backend/` and in `frontend/`. An unused shared file is not
   covered by the backend check, so confirm at least one of them includes it, or run it
   as in step 2.
2. Run `.safeParse` with one valid and one invalid sample per schema, in a throwaway
   `tsx` script outside the repo's tracked files.
3. If the frontend imports a schema as a runtime value, also run its build: type-checking
   doesn't prove the bundler resolves files outside `frontend/`.

Report a check that couldn't run as not run.

### Finish

Run the `doc-reviewer` skill, then report: files created or changed, schemas and types
per file, consumers updated, check results, and anything the user left for later. Don't
commit unless asked.
