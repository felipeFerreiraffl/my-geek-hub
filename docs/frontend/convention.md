# Frontend conventions

Explanation about the naming and the logic to create files in the frontend. General conventions (language, commits, branches) are in the [global convention.md](../convention.md). Most rules follow the [backend conventions](../backend/convention.md).

## Naming

| Case              | Used for                                                                | Examples                                                        |
| ----------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------- |
| `camelCase`       | Functions, variables, hooks, object properties and props.               | `cn`, `withWeight`, `pwdShow`, `isFieldPwd`, `resolvedType`     |
| `PascalCase`      | Components, interfaces, types and screen folders.                       | `Button`, `AuthScreen`, `ButtonProps`, `ButtonVariant`, `Auth/` |
| `SCREAMING_SNAKE` | Fixed values declared outside the main function (the `export default`). | `ICONS`, `BUTTON_VARIANTS`, `AUTH_CONTENT`                      |
| `kebab-case`      | Folders and files of `app/`, images and SVG files.                      | `(auth)/auth/page.tsx`, `logo-dark.svg`                         |

### Constants: inside or outside the component?

- **Outside** (`SCREAMING_SNAKE`) → a fixed value that doesn't depend on props or state: variant styles, static content, icon maps.
- **Inside** (`camelCase`) → a value built on each render, or that depends on props or state.

Where "outside" lives depends on the component:

- **UI component** (`components/ui/`) → in the same file, above the component (`BUTTON_VARIANTS`).
- **Screen** (`components/screens/`) → in the screen's `helpers/constants.ts` (`AUTH_CONTENT`). See [Screen helpers](#screen-helpers).

```tsx
const BUTTON_VARIANTS: Record<ButtonVariant, ButtonStyle> = { ... }; // fixed value

export default function Field({ type, ...props }: FieldProps) {
  const [pwdShow, setPwdShow] = useState(false);
  const isFieldPwd = type === "password";                           // depends on props
  ...
}
```

### Types

| Pattern              | Meaning                                       | Example                     |
| -------------------- | --------------------------------------------- | --------------------------- |
| `<Component>Props`   | Props of a component (`interface`).           | `ButtonProps`, `FieldProps` |
| `<Component>Variant` | Variants of a component (union type).         | `ButtonVariant`             |
| `<Component>Style`   | Classes of each part of a variant.            | `ButtonStyle`               |
| `<Screen><Thing>`    | Types of a screen, in its `helpers/types.ts`. | `AuthPhase`, `AuthContent`  |

- Props `interface`s extend the native element when the component wraps one: `interface ButtonProps extends ComponentProps<"button">`.
- Fixed sets of values use union types (`"default" | "secondary"`) instead of TypeScript `enum`.

### Components

| Kind             | Name of the component | Example                          |
| ---------------- | --------------------- | -------------------------------- |
| Page (`app/`)    | Always `Page`.        | `export default function Page()` |
| Screen           | `<Screen>Screen`.     | `AuthScreen`                     |
| Screen aggregate | `<Screen><Part>`.     | `AuthForm`                       |
| UI component     | Name of what it is.   | `Button`, `Field`, `Icon`        |

## Files

### Folders and names

| Folder                           | File name                                                                                | Example                                            |
| -------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `app/`                           | Next.js special files, folders in `kebab-case`.                                          | `(auth)/auth/page.tsx`                             |
| `components/`                    | `PascalCase`, same name as the component.                                                | `Button.tsx`, `AuthForm.tsx`                       |
| `constants/`, `libs/`, `styles/` | `camelCase`, the name of what it holds.                                                  | `icons.tsx`, `cn.ts`, `fonts.ts`                   |
| `styles/` (CSS partials)         | `_` + `camelCase`.                                                                       | `_themes.css`, `_utilities.css`                    |
| `services/`                      | Topic in `camelCase` + `.service.ts` suffix, exporting a `<topic>Service` object.        | `auth.service.ts` (`authService`)                  |
| `types/`                         | `camelCase` + `.types.ts` suffix, or `.d.ts` for module declarations.                    | `general.types.ts`, `svgr.d.ts`                    |
| `screens/<Screen>/helpers/`      | Fixed name by role: `constants.ts`, `types.ts`, `utils.ts`, or `use<Part>.ts` for hooks. | `helpers/constants.ts`, `helpers/useAuthSwitch.ts` |

Folders outside `components/screens/` are lowercase, and so is `helpers/` inside a screen. Folders in `libs/` name the scope of the library (`libs/css/`).

### Screens

Each page in `app/` has one screen in `components/screens/`:

- **With aggregates** → a `PascalCase` folder, with an `index.tsx` (main component) and the aggregates named with the folder prefix.

  ```txt
  screens/Auth/
  ├── index.tsx       export default function AuthScreen()
  └── AuthForm.tsx    export default function AuthForm()
  ```

- **Without aggregates** → a single `PascalCase` file (e.g. `screens/Home.tsx`). It becomes a folder as soon as it needs an aggregate or a helper.

Then create the page, which only renders the screen:

```tsx
// app/(auth)/auth/page.tsx
import AuthScreen from "@/components/screens/Auth";

export default function Page() {
  return <AuthScreen />;
}
```

### Screen helpers

The components of a screen (`index.tsx` and its aggregates) only hold **markup**. Anything else used only by that screen goes to `helpers/`, in the file of its role:

| Goes to                | When                                                | Example                            |
| ---------------------- | --------------------------------------------------- | ---------------------------------- |
| `helpers/constants.ts` | Fixed value (texts, field lists, options).          | `AUTH_CONTENT`                     |
| `helpers/types.ts`     | Type or interface of the screen.                    | `AuthPhase`, `AuthContent`         |
| `helpers/utils.ts`     | Pure function, with no React and no state.          | `formatScore(score)`               |
| `helpers/use<Part>.ts` | State, effects and event handlers of one aggregate. | `useAuthSwitch()` for `AuthSwitch` |

Rules:

- **Create a file only when it has content.** No empty `utils.ts` "for later".
- **One hook per aggregate**, named after it (`AuthSwitch` → `useAuthSwitch`). The aggregate calls the hook and only renders what it returns. A small `useState` used by the markup only (e.g. a toggle) can stay in the component.
- **Promote on the second use.** When another screen needs a helper, move it to the global folder of its role (`constants/`, `types/`, `hooks/`) and import it with `@/`. Don't import one screen's helpers from another screen.
- **Validation isn't a helper.** Schemas that describe a request or response come from `shared/` (`@shared/*`).
- A collection keyed by a union type is a `Record`, same as variants:

  ```ts
  // helpers/types.ts
  export type AuthPhase = "login" | "register";

  // helpers/constants.ts
  export const AUTH_CONTENT: Record<AuthPhase, AuthContent> = {
    login: { title: "Login", ... },
    register: { title: "Register", ... },
  };
  ```

**When to split into more files:** if one role file gets too long or mixes unrelated things, turn it into a folder with the same name (`helpers/constants.ts` → `helpers/constants/<topic>.ts`). Don't do it ahead of time.

### Server and Client Components

Components are **Server Components** by default. Add `"use client"` only to the file that needs state, effects or events (e.g. `Field`, `AuthSwitch`), keeping it as low in the tree as possible. Helper hooks (`use<Part>.ts`) don't need the directive: they run inside the Client Component that calls them. The main component of a screen (`index.tsx`) stays a Server Component.

## Code patterns

### Imports

- Use the `@/*` alias instead of relative paths: `@/components/ui/core/Button`. The only exception is a file in the **same component folder**, imported with `./`: an aggregate in its screen `index.tsx` (`./AuthForm`), a screen's helpers (`./helpers/constants`, or `./types` between helpers), or a sibling UI component (`./Icon` in `Field`). Never go up with `../`.
- No file extension in the imports (the bundler resolves them).
- Components use `export default`. Constants, helpers and types use named exports (`ICONS`, `cn`, `SVGIcon`).

### Requests

Every request to the backend is a function of a service, built with `fetchApi`. Services don't use TanStack Query: `useMutation` and `useQuery` stay in the hooks. Rules and reasons in [services.md](services.md).

### Styling

- Style with Tailwind classes, using only the **semantic tokens** of `@theme` (`bg-card`, `text-foreground`, `font-heading`, `text-heading-h4`), never the raw `--mgh-*` values.
- Join classes with `cn()` (`libs/css/cn.ts`) whenever they are conditional or can be overridden by a `className` prop.
- Variants are a `Record<Variant, Style>` constant outside the component, with one entry per part of the component:

  ```tsx
  const BUTTON_VARIANTS: Record<ButtonVariant, ButtonStyle> = {
    default: { button: "bg-accent ...", border: "...", label: "..." },
    secondary: { button: "bg-transparent ...", border: "...", label: "..." },
  };
  ```

- A new token or utility goes in `styles/_themes.css` or `styles/_utilities.css`. If it creates a new class name (a text size, a radius, a border width), add it to `extendTailwindMerge` in `libs/css/cn.ts` too, or `cn()` won't solve its conflicts correctly.

### Animations

`app/layout.tsx` loads Motion with `LazyMotion` (`domMax`, `strict`). Use the `m` components from `motion/react-m` (`<m.div>`), never `motion.div`: in `strict` mode it throws, since it would load the whole bundle.

### Icons

Use the `Icon` component with an icon from `ICONS` (`constants/icons.tsx`), never a Phosphor icon directly. A new icon is added to the right category of `ICONS`; wrap it with `withWeight()` when it needs a weight other than the default.

```tsx
<Icon icon={ICONS.status.visible.true} className="text-foreground" />
```

## Next reads

- [services.md](services.md) — how the frontend calls the backend.
- [architecture.md](architecture.md) — how the frontend is organized.
- [stack.md](stack.md) — libraries and tools of the frontend.
