# Project instructions

Design engineering portfolio project: an original, enterprise-focused design system (React + Storybook) and an example admin app built on it. The owner is a product designer / UX engineer. Optimize for **visual quality first**, then Storybook, maintainable components, the example app, accessibility and tests, and the case study.

Timeline: 1–2 days. Favor shipping polished, focused work over breadth.

## Stack (decided — see docs/decisions.md)
- React 19, TypeScript (strict), Vite, pnpm. Single package, no monorepo.
- Tailwind CSS v4, mapped to **semantic tokens** defined as CSS variables.
- React Aria Components (RAC) for interactive behavior (focus, keyboard, ARIA). TanStack Table for DataTable logic.
- Storybook (react-vite) with addon-docs, addon-a11y, and addon-vitest (stories run as browser tests).
- Deploy: GitHub Pages via `.github/workflows/deploy.yml` (typecheck + tests, then app at `/keyline/`, Storybook at `/keyline/storybook/`).
- Deferred: Style Dictionary, Code Connect, npm publishing, Chromatic/visual regression, elaborate CI.

## Repository layout
```
src/
  tokens/        primitives.css (raw ramps), semantic.css (Tailwind @theme + dark overrides)
  components/    one folder per component: Name.tsx, Name.stories.tsx, index.ts
  lib/           cn() and composeClassName() only
  docs/          Storybook Foundations pages + Introduction.mdx
  app/           Keyline Console example app (hash router, store, screens, App.stories.tsx flows)
docs/            roadmap, decisions, case-study notes
explorations/    visual direction studies (not shipped)
```

## Rules
- **No hardcoded colors, sizes or radii in components.** Use semantic Tailwind utilities backed by tokens (`bg-surface`, `text-fg-muted`, `border-line-strong`). Primitive tokens are only referenced by semantic tokens.
- **Use RAC for behavior; we own the styling and the API.** Style RAC states through its render props or data attributes (`data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`, `data-selected`, `data-invalid`).
- Component APIs: small, typed, consistent prop names across components (`variant`, `size`, `isDisabled` following RAC conventions). Forward refs and `className`. No speculative props.
- Every interactive component needs: a visible focus-visible state, hover/pressed/disabled states, keyboard support, and an accessible name.
- Stories: a Playground story with controls, an "All variants/states" story, a realistic usage example, and at least one `play` interaction test for interactive components. Docs are concise: when to use, anatomy, accessibility notes.
- Accessibility target: WCAG 2.2 AA. axe runs on every story with `test: 'error'`; add a `globals: { theme: 'dark' }` story for new visual components.
- Fix contrast problems in tokens, not in components. React Aria state → Tailwind variants: `is-hovered:`, `is-pressed:`, `is-focus-visible:`, `is-selected:`, `is-invalid:`, `is-disabled:`.
- Overlays (Select, Menu, Tooltip, Dialog) render in portals: in tests query with `screen`, and wrap visibility checks in `waitFor` (entry animations).
- Keep dependencies minimal. Ask before adding a new runtime dependency.
- Don't modify unrelated files. Never commit secrets. Never touch the owner's existing portfolio repo.

## Workflow
- Work in coherent batches. Before calling a batch done, run `pnpm typecheck`, `pnpm test`, and `pnpm build-storybook`, and review screenshots of the new stories in light and dark.
- Ask the owner about decisions that materially change design or direction. Decide minor implementation details autonomously and note notable ones in `docs/decisions.md`.
- Explain consequential technical decisions in 1–3 sentences, framed for a UX engineering interview.
- Small, meaningful commits (conventional style: `feat(button): …`, `docs: …`).

## Case study logging (keep it lightweight; never fabricate)
After each batch, append short entries to:
- `docs/case-study/journal.md` — what was built, design iterations, challenges, and how they were solved.
- `docs/case-study/ai-review-log.md` — when generated code was wrong, inaccessible or overbuilt: what it was, why it was a problem, and the fix.
- `docs/case-study/metrics.md` — real numbers only (components, stories, tests, a11y results, bundle size).
- `docs/case-study/a11y-findings.md` — each accessibility issue: how it was found and how it was fixed.
- `docs/case-study/portfolio-brief.md` — the consolidated source for the portfolio case study. Update it after every batch: keep the [Owner]/[Claude] attribution and [Done]/[Proposed]/[Planned] status labels accurate, and add a changelog line.
