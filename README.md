# Keyline

**An enterprise design system for identity, access and developer tooling products.** It's built in code with React, TypeScript, Tailwind CSS v4 and React Aria Components, documented in Storybook, and demonstrated in a working example app.

**[Storybook](https://mdunkelman.github.io/keyline/storybook/)** · **[Example app: Keyline Console](https://mdunkelman.github.io/keyline/)**

---

## What's here

| | |
|---|---|
| **Design tokens** | Two tiers in CSS custom properties: primitive ramps → semantic tokens, re-pointed for dark mode. Exposed as Tailwind utilities, with Tailwind's default palette disabled. |
| **Components** | Button, IconButton, TextField, SearchField, Checkbox, Switch, Select, Badge, Alert, Tooltip, Dialog, Tabs, DropdownMenu, DataTable, Toast, Breadcrumbs, EmptyState, Skeleton, Spinner, Kbd |
| **Storybook** | Playgrounds with controls, every variant and state, usage guidance, token documentation, and light/dark theming |
| **Tests** | 82 stories run as browser tests in Vitest + Playwright: 33 interaction tests plus an axe accessibility check on every story, in both themes |
| **Example app** | *Keyline Console*, an agent and service identity manager: filtering, sorting, bulk actions, form validation, destructive confirmations, plus loading, empty and error states |

## Design direction

Keyline is built for dense, information-rich admin interfaces where people audit, compare and change things that matter.

- **Graphite and amber.** Graphite neutrals keep the interface calm. Amber marks the primary action and the current selection. Warning is a red-orange (hue ≈ 24°), kept clearly apart from the brand amber (≈ 42°).
- **Dense, not cramped.** 13px base text, 32px controls, 44px rows. Geist for UI text and Geist Mono for machine values such as IDs, scopes and keys.
- **Accessible by construction.** Behavior comes from React Aria. The tokens encode accessibility decisions too: in light mode the focus ring is ink, because amber doesn't reach 3:1 on white.

## Architecture

```
src/
  tokens/       primitives.css  → raw ramps (--kl-graphite-500)
                semantic.css    → purpose tokens in Tailwind @theme, with dark overrides
  components/   one folder per component: Component.tsx, Component.stories.tsx, index.ts
  lib/          cn() (clsx + tailwind-merge) and a React Aria className helper
  docs/         Foundations pages (color, type, spacing, elevation)
  app/          Keyline Console: hash router, in-memory store, screens
```

**Who owns what**

| Layer | Provided by | What we implement |
|---|---|---|
| Interaction behavior (focus, keyboard, ARIA, overlays) | React Aria Components | Choosing patterns, wiring labels and descriptions |
| Table state (sort, filter, select, paginate) | TanStack Table v8 | Markup, `aria-sort`, selection labels, density, pagination UI |
| Visual design, anatomy, states, API | Keyline | Everything |

Key decisions are recorded in [`docs/decisions.md`](docs/decisions.md).

## Develop

```bash
pnpm install
pnpm dev               # example app
pnpm storybook         # Storybook on :6006
pnpm test              # every story as a browser test (interactions + axe)
pnpm typecheck
```

Each push to `main` runs typecheck and tests, then deploys the app and Storybook to GitHub Pages.

## Scope and honesty

Keyline is an independent portfolio project, not a production system: the console uses local mock data and simulated latency. Deferred on purpose: Style Dictionary token pipeline, Figma Code Connect, npm publishing, visual regression testing, Combobox, and Drawer.
