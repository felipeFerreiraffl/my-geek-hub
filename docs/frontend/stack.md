# Frontend stack

Explanation of the libraries and tools used by the frontend. Exact versions are in `frontend/package.json`.

## Runtime

| Tool | Purpose |
|---|---|
| Node.js (LTS) | Runs the dev server and the build. |
| TypeScript | Language of the project (`strict` mode). |
| `next` (v16) | React framework: App Router, Server Components, fonts and bundling (Turbopack). |
| `react` / `react-dom` (v19) | UI library. |
| `babel-plugin-react-compiler` | React Compiler, enabled in `next.config.ts` (`reactCompiler: true`): memoizes components automatically. |

## Styling

| Library | Purpose |
|---|---|
| `tailwindcss` (v4) | Utility classes. Theme and utilities are set in CSS (`styles/`), with no `tailwind.config`. |
| `@tailwindcss/postcss` | Runs Tailwind through PostCSS (`postcss.config.mjs`). |
| `clsx` | Joins conditional classes. |
| `tailwind-merge` | Solves conflicting Tailwind classes. Extended with the custom tokens in `libs/css/cn.ts`. |
| `next/font` | Loads the Google Fonts (Bricolage Grotesque, IBM Plex Sans) in `styles/fonts.ts`. |

## UI

| Library | Purpose |
|---|---|
| `@phosphor-icons/react` | Icon set, mapped in `constants/icons.tsx`. |
| `@svgr/webpack` | Imports `.svg` files as React components (typed in `types/svgr.d.ts`). |
| `motion` | Animations, loaded on demand with `LazyMotion` in `app/layout.tsx`. |

## Tooling

| Tool | Purpose |
|---|---|
| `eslint` + `eslint-config-next` | Lint, with the Next.js Core Web Vitals and TypeScript rules (`eslint.config.mjs`). |

## Scripts

```bash
npm run dev     # start the dev server
npm run build   # production build
npm run start   # run the production build
npm run lint    # run ESLint
```

## Next reads

- [architecture.md](architecture.md) — how the frontend is organized.
- [convention.md](convention.md) — naming and how to create new files.
