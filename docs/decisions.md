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
