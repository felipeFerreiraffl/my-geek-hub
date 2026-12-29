# Frontend architecture

Explanation of how the `frontend/` folder is organized and why each part exists. For how the frontend talks to the backend, see the [general architecture](../architecture.md).

## Shape

```txt
frontend/
├── src/
│   ├── app/            Next.js routes (App Router): pages and layouts
│   ├── components/
│   │   ├── screens/    Screens of the app, imported by the pages (+ their helpers/)
│   │   └── ui/
│   │       └── core/   Primitive components (Button, Field, Icon)
│   ├── constants/      Fixed values used across the project
│   ├── libs/           Helpers for external libraries
│   ├── services/       Requests to the backend, one file per topic
│   ├── styles/         Tailwind theme, utilities and fonts
│   └── types/          General TypeScript types
├── next.config.ts
├── eslint.config.mjs
├── postcss.config.mjs
├── package.json
└── tsconfig.json
```

## `src/`

The main code of the frontend. Everything the app renders lives here.

### `app/`

The routes of the app, following the Next.js App Router. Each folder is a segment of the URL, and the `page.tsx` inside it is what renders on that path.

```txt
app/
├── (auth)/             Route group: organizes routes without changing the URL
│   └── auth/
│       └── page.tsx    /auth
├── layout.tsx          Root layout: fonts, global styles, <main>, TanStack Query and Motion setup
└── page.tsx            /
```

A page is **thin**: it only imports its screen from `components/screens/` and renders it, passing route data (e.g. `searchParams`) as props. The logic, layout and content of the screen live outside `app/`.

```tsx
import AuthScreen from "@/components/screens/Auth";

export default function Page() {
  return <AuthScreen />;
}
```

**Why thin pages?** `app/` only describes the routes. This way, a screen can change without touching the routing, and a route can move (e.g. into a new group) without touching the screen.

The folders follow the common Next.js conventions: route groups in parentheses (`(auth)`), segments in `kebab-case`, and the special file names of the framework (`page.tsx`, `layout.tsx`).

### `components/`

The components of the project, split by role.

#### `screens/`

The screens of the app: one per page. Most of them are **Server Components**, and only the parts that need state or events are Client Components (`"use client"`).

A screen can be a single file or a folder:

- **Screen with aggregates** → a folder with an `index.tsx` for the main component (Server Component), one file per aggregate named with the screen prefix, and an optional `helpers/` folder.

  ```txt
  screens/Auth/
  ├── index.tsx           AuthScreen: the main component
  ├── AuthSwitch.tsx      Aggregate: phase state and the two animated slots (Client Component)
  ├── AuthCard.tsx        Aggregate: card that resizes and fades its content between phases
  ├── AuthForm.tsx        Aggregate: login/register form
  ├── AuthCta.tsx         Aggregate: call to switch phase
  └── helpers/            Non-visual code used only by this screen
      ├── constants.ts    AUTH_CONTENT, card styles and transition timings
      ├── types.ts        AuthPhase, AuthContent, AuthCardVariant
      ├── utils.ts        parseAuthPhase: reads ?method
      └── useAuthSwitch.ts  Phase state and URL sync
  ```

- **Screen without aggregates** → a single file, without a folder (e.g. `screens/Home.tsx`). If it needs helpers, it becomes a folder (`Home/index.tsx` + `Home/helpers/`).

The page imports the folder, which resolves to its `index.tsx`: `import AuthScreen from "@/components/screens/Auth"`.

##### `helpers/`

Everything a screen needs that **isn't markup** lives in its `helpers/` folder, so the components only hold the layout and stay short. Each file has a fixed name by role, and is only created when there is something to put in it:

| File           | Content                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------- |
| `constants.ts` | Fixed values: static content, texts, field lists (`AUTH_CONTENT`).                                  |
| `types.ts`     | Types and interfaces used by the screen and its helpers (`AuthPhase`, `AuthContent`).               |
| `utils.ts`     | Pure functions: no React, no state (formatting, mapping, building values).                          |
| `use<Part>.ts` | Custom hooks with the state and events of one aggregate (e.g. `useAuthSwitch.ts` for `AuthSwitch`). |

**Why co-located?** The helpers of a screen only make sense for that screen. Keeping them next to it means a screen can be moved or deleted as one folder, and nothing global grows with one-off code.

When a helper starts being used by a **second screen**, it moves out to the global folder of its role: `constants/`, `types/`, or `hooks/` (created when the first hook is promoted). A function that wraps an external library goes to `libs/` instead.

Form validation doesn't live in `helpers/`: request and response schemas come from the root `shared/` folder (`@shared/*`), so the frontend and the backend validate the same contract.

#### `ui/`

The UI components of the project, reused across screens.

- `core/` → **primitive** components: the most basic building blocks, with no knowledge of any screen (`Button`, `Field`, `Icon`).

| File         | Content                                                                      |
| ------------ | ---------------------------------------------------------------------------- |
| `Button.tsx` | Button with variants (`default`, `secondary`) and animated corners on hover. |
| `Field.tsx`  | Input with label. Password fields get a button to show or hide the value.    |
| `Icon.tsx`   | Renders an SVG or Phosphor icon, with an optional accessible label.          |

### `constants/`

Fixed values used in more than one place, split by theme (values used by one screen only stay in its `helpers/constants.ts`).

| File        | Content                                                                                        |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `api.ts`    | `API_BASE_PATH` and `ROUTES`, the backend paths grouped by topic.                              |
| `icons.tsx` | `ICONS`, the map of every icon used by the app, grouped by category (`status`, `social`, etc). |

`icons.tsx` is the only `.tsx` file expected here: Phosphor icons need JSX to set a fixed `weight` (`withWeight(GithubLogoIcon, "fill")`).

### `libs/`

Setup and helpers that are specific to an **external library**, split by scope in folders.

| File                      | Content                                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `css/cn.ts`               | `cn()`, which joins classes with `clsx` and solves conflicts with `tailwind-merge`, aware of the custom tokens.                                |
| `query/getQueryClient.ts` | Creates the TanStack Query client: a new one per request on the server, a single one in the browser. Sets the default `staleTime` and `retry`. |
| `query/Providers.tsx`     | Client Component that provides the query client, used by `app/layout.tsx`.                                                                     |

### `services/`

The requests to the backend. Each topic of the API has a `<topic>.service.ts` with a `<topic>Service` object, and all of them use `fetchApi` (`services/helpers/api.ts`). They don't depend on React or TanStack Query.

Full explanation: [services.md](services.md).

### `styles/`

Everything related to the Tailwind setup and the fonts.

| File             | Content                                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `globals.css`    | Entry point, imported by `app/layout.tsx`. Imports Tailwind and the partials.                                            |
| `_themes.css`    | Design tokens: raw values in `:root` (`--mgh-*`) and the Tailwind theme in `@theme` (fonts, text sizes, colors, radius). |
| `_utilities.css` | Custom utility classes with `@utility` (e.g. border widths: `border-x-thin`, `border-bold`).                             |
| `_base.css`      | Global reset (margin, padding, box-sizing, etc).                                                                         |
| `fonts.ts`       | Fonts loaded with `next/font/google` (Bricolage Grotesque for headings, IBM Plex Sans for body).                         |

Files starting with `_` are **partials**: they are never imported directly, only through `globals.css`.

The tokens have two levels:

```txt
--mgh-primary-main      Raw value (:root)        →  the palette, named by what it is
--color-accent          Semantic token (@theme)  →  the role, used in the classes (bg-accent)
```

Components only use the semantic tokens (`bg-card`, `text-foreground`, `text-heading-h4`), never the `--mgh-*` values.

### `types/`

General TypeScript types of the project, split by theme: types used in more than one place (`general.types.ts`) and declarations for modules (`svgr.d.ts`, which types `.svg` imports as React components, and `react-query.d.ts`, which sets the default error of TanStack Query).

Types used by only one component (e.g. `ButtonProps`, `ButtonVariant`) don't live here: they stay in the component file. Types used only by one screen go to its `helpers/types.ts`.

## Next reads

- [services.md](services.md) — how the frontend calls the backend.
- [stack.md](stack.md) — libraries and tools of the frontend.
- [convention.md](convention.md) — naming and how to create new files.
