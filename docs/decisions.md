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
- Focus ring: ink in light mode, amber in dark mode. (Superseded by D13: the focus ring now follows the brand layer.)

**Trade-off:** inputs have slightly heavier borders than a typical minimal SaaS look, which suits the "precision tool" direction.

## D10. Hash router instead of React Router
Four routes, deployed to GitHub Pages (no server rewrites). About 40 lines with `useSyncExternalStore`. **Trade-off:** `#/` URLs; swap in a real router if the app grows.

## D11. React Aria's Toast is wrapped despite being `UNSTABLE_`
Its accessibility behavior is the hard part: landmark region, F6 navigation, timers that pause on focus, announcements. It's wrapped in `components/Toast`, so an API change touches one file.

## D12. Axe runs on every story; one scoped exclusion
`a11y.test: 'error'` fails the suite on any violation. The only exclusion is `[data-live-announcer]`, React Aria's hidden announcer node, which can reference unmounted text after announcing. Excluding just that node keeps every rule active everywhere else.

## D13. Monochrome Ink on a shared neutral foundation (replaces graphite and amber)
Two palette studies (`explorations/palettes`) applied the alternatives to the real Console and components. The first found that tinted canvases colored how each accent was perceived. The second put five accents on one identical neutral foundation. The owner chose **Monochrome Ink**:
- **Foundation:** white surfaces, a cool-neutral gray canvas (`gray-50` #f3f4f6) and a lifted neutral charcoal in dark mode (`gray-1000` #111213, `gray-925` #1b1c1d) in place of near-black. Lightness steps match the old graphite ramp, so hierarchy and contrast carry over.
- **Accent:** ink (`ink-900` #192029 in light, `ink-100` #e3e8f0 in dark). Status colors are now the only hues, so interactive and semantic color never compete. The amber was measured at ΔE 15 from warning orange; ink sits at 45 (light) and 27 (dark).
- **Brand layer:** `tokens/brand.css` defines `--kl-brand-*` (accent, hover, pressed, on-accent, subtle, line, text, focus) per theme, and semantic tokens read only from it. A new accent replaces that file, or scopes a variant under a selector, and must meet the contrast contract documented there.
- **Status colors unchanged.** Info stays standard blue.

**Trade-off:** selection and the accent badge are gray, so brand recognition moves to the logo, type and layout. Accent-subtle (selected rows) is quieter than hover; resolved in D14.

## D14. Styling review: state structure, type roles, alignment (approved by owner)
After D13, a selected row sat ΔE 1.2 from a hovered row, and dark-mode hover darkened rows while selection lightened them. The owner approved 15 changes, prototyped and reviewed as before/after renders:
- **States:** selected rows get `accent-subtle` (now ink-100 / gray-850) plus a 2px leading accent rule (`indicator-start` utility); new `row-hover` and `accent-subtle-hover` tokens; `accent-text` → ink-700 to keep the 4.5:1 contract on the new fill. Selected tab counts are solid ink; the accent badge is an ink outline.
- **Type roles:** section headings 13px semibold sentence case; mono caps reserved for data labels; group labels sans; one 20px metric size.
- **Alignment and shape:** sidebar header aligned to the 48px top bar; page actions on the title row; 32×20 switch; concentric 4px popover items; 1.75 icon strokes; flat filled buttons.
- **Owner's calls on the open questions:** light `surface-sunken` maps to the canvas gray, so table headers and footers read as a band (ΔE 3.3 from surface, was 1.5). Dark-mode alert fills stay unchanged for now.

**Trade-off:** in light mode, a hovered row and the header band share the canvas gray; selection stays distinct through its stronger fill and leading rule.

## D15. Figma library generated from code, within the free Starter plan
The Figma library is built by Claude Code through the Figma MCP server (Plugin API scripts) from `figma/tokens.json`, which `figma/export-tokens.mjs` extracts from the token CSS. The code stays the source of truth; Figma mirrors it.
- **Naming:** variables use the CSS names grouped by role (`--color-fg-muted` → `fg/fg-muted`, `--color-accent` → `accent/accent`) with `var()` code syntax; components and variants use the React names and prop values.
- **Starter limit:** one mode per collection. Light and dark are twin collections (`Keyline / Light`, `Keyline / Dark`) with identical variable names. Components bind to Light; dark screens are clones whose bindings are swapped to the same-named Dark variables and `dark/` shadow styles.

**Trade-off:** designers can't flip a frame's mode in Figma; dark mode is a generated copy. Upgrading the plan would let the two collections merge into one with two modes without renaming anything.

## D16. Case-study live demos run real Storybook stories
The case study embeds Storybook stories (Button states, DataTable selection, an accent switcher) and the Console itself rather than recreating them, so every interactive element is the shipped code. Alternative accents for the switcher live in `src/docs/brand-variants.css`, a docs-only file that overrides only the `--kl-brand-*` layer and re-declares the semantic accent tokens inside its scope (they resolve where declared, the same reason the dark block re-declares them). Screenshots stay as the primary evidence; demos sit beside them. The keyboard recording plays only while visible, never under reduced motion, and has a pause button.

## D17. Case study: one view per screen size, monochrome logos
The Console shows the live app on desktop and screenshots on phones, so readers never see the same screen twice. Tool logos are single-color inline SVGs from Simple Icons (CC0) so they don't compete with the editorial palette or the monochrome story; tools without an icon get a neutral two-letter mark rather than an improvised logo.

## D18. Homepage: keep the existing layout, add Keyline in its own section
Keyline goes on the portfolio homepage in a separate Independent Work section under the PTC case studies, using the same project card as the PTC stories (image left, text right, light gray thumbnail panel like the soft panels behind the PTC images). A dark panel was tried and felt too heavy. The distinction comes from the section, not from shrinking the card. The existing PTC section stays exactly as it is. A smaller compact row was tried first and set aside because it looked disconnected from the editorial layout.

**Trade-off:** a 2–3 grid would have made the page shorter and given SSO more prominence, but the current layout has been working in interviews and carries the site's editorial character. The grid mockups are kept in `docs/case-study/homepage-mockups/grid-2-3/`.
