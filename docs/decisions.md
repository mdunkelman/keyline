# Decision log

Short entries: context → decision → why → trade-off.

## D1. Single Vite package, no monorepo
One app hosts the components, Storybook and the example app. **Why:** speed and simplicity. Nothing is published to npm yet. **Trade-off:** extracting a publishable package later needs a library build step.

## D2. React Aria Components for behavior
**Why:** it covers the most complex interaction patterns (select, menu, dialog, tabs, table) with strong keyboard, focus and screen reader support, and it's unstyled, so the visual identity is entirely ours. **Trade-off:** a more verbose API than Radix; the RAC + Tailwind combination is less common than shadcn's Radix + Tailwind, which also helps distinguish this project.

## D3. CSS-variable tokens in two tiers, exposed through Tailwind v4 `@theme`
Primitives (raw color ramps, font sizes, radii) → semantic tokens (`--color-surface`, `--color-fg-muted`, `--color-accent`), which change per theme via `[data-theme="dark"]`. Components only use semantic utilities. **Why:** theming happens at runtime with no rebuild, and the same names can map to Figma variables later. **Trade-off:** no Style Dictionary pipeline yet, so tokens are hand-authored CSS.

## D4. TanStack Table for DataTable logic
Headless: it provides sorting, filtering, selection and pagination state. We own all markup, styles and accessibility. **Why:** a well-tested state model without its own look.

## D5. GitHub Pages for hosting
One Actions workflow builds the app and Storybook into a single static site. **Why:** free, no extra accounts. **Trade-off:** no PR preview deploys (add Chromatic later if wanted).

## D6. Code-first design, Figma afterward
Storybook is the design and review surface. A Figma library of foundations and representative components comes after the MVP.

## D7. TanStack Table v8, not v9
v9 (Aug 2026) introduced a new feature-slot API. **Why v8:** a stable, widely documented API reduces risk on a one-day build. The DataTable wraps it, so a later migration touches one file. **Trade-off:** not on the newest major version.

## D8. TypeScript 7 for `tsc`, TypeScript 6 for Storybook
Storybook's docgen needs the TypeScript compiler API, which TS 7 (the native port) doesn't expose. `@typescript/native` (TS 7) runs typecheck; the `typescript` alias (TS 6) serves Storybook. **Trade-off:** two compiler versions in devDependencies.

## D9. Accessibility encoded in tokens
- `fg-subtle` raised to ≥4.5:1 on every surface where text appears (was 3.5:1).
- `line-input` raised to ≥3:1 against fields (WCAG 1.4.11; was 1.8:1). Secondary buttons use the lighter `line-strong`, because their label already identifies them.
- Focus ring: ink in light mode, amber in dark mode.

**Trade-off:** inputs have slightly heavier borders than a typical minimal SaaS look, which suits the "precision tool" direction.

## D10. Hash router instead of React Router
Four routes, deployed to GitHub Pages (no server rewrites). About 40 lines with `useSyncExternalStore`. **Trade-off:** `#/` URLs; swap in a real router if the app grows.

## D11. React Aria's Toast is wrapped despite being `UNSTABLE_`
Its accessibility behavior is the hard part: landmark region, F6 navigation, timers that pause on focus, announcements. It's wrapped in `components/Toast`, so an API change touches one file.

## D12. Axe runs on every story; one scoped exclusion
`a11y.test: 'error'` fails the suite on any violation. The only exclusion is `[data-live-announcer]`, React Aria's hidden announcer node, which can reference unmounted text after announcing. Excluding just that node keeps every rule active everywhere else.
