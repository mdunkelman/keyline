# Build journal

## 2026-12-16 — Setup and direction exploration
- Scaffolded Vite + React + TypeScript, Tailwind v4, React Aria Components and Storybook (with docs, a11y and Vitest addons).
- Built `explorations/directions.html`: three visual directions (Ledger, Meridian, Basalt) rendered on the *same* markup for a realistic service-identity list. Only CSS variables differ between them, which already proves out the token architecture: tabs, badges and table headers change character through tokens alone.
- Basalt finding: amber fails contrast as a focus ring on white, so the light theme uses an ink focus ring and the dark theme uses amber. This is an early example of tokens encoding an accessibility decision.

## 2026-12-16 — Keyline: foundations → components → app (single day)
**Direction.** Chose "Basalt" (graphite + amber, Geist) and named it **Keyline**. Borrowed Ledger's uppercase mono table headers and tighter density. The owner's constraint, that the brand must not read as warning, led to moving warning to a red-orange (hue ≈ 24°) and keeping amber at ≈ 42°. A `Badge / Accent vs. warning` story checks the two side by side.

**Tokens.** Primitive ramps → semantic tokens inside Tailwind v4 `@theme`. `--color-*: initial` removes Tailwind's palette, so only Keyline tokens exist as utilities, and hardcoded colors can't slip in. Result: 0 hex values in component or app code.

**Components.** 19 component folders on React Aria Components, with DataTable on TanStack Table. Pattern: RAC exposes state as data attributes (`data-hovered`, `data-focus-visible`), mapped to Tailwind custom variants (`is-hovered:`), so state styling reads like design specs.

**Testing.** Every story runs in a real browser through Vitest + Playwright, with axe set to *fail* on violations. The first run had 19 failures, most of them real accessibility bugs (see `a11y-findings.md`).

**App.** Keyline Console: identities list (type tabs, search, status filter, sort, selection, bulk revoke), detail page (overview, scopes as immediate switches, activity), audit log and settings. A **Demo menu** turns on slow network, failing requests or an empty workspace, so reviewers can see every loading, error and empty state.

## Deploy
- CI first failed on a lockfile mismatch, then on an unhandled `AbortError` from overlapping toast view transitions. Every test passed, but Vitest correctly treats unhandled errors as failures. Both fixed.
- Once GitHub Pages was enabled, the deploy succeeded. Checked the live app and Storybook in a headless browser: identities load, search filters, detail/audit/settings routes and the create dialog work, dark theme persists, the Storybook sidebar order and docs render. The only console error was a root `/favicon.ico` 404 from the story iframe, fixed with `preview-head.html`.

## Palette study (exploration, not shipped)
- Built `explorations/palettes/`: an interactive study that runs the **real** Console and a board of real components inside preview frames and re-points only the `--color-*` semantic tokens. Typography, spacing and anatomy stay identical, so palettes can be judged in isolation. `pnpm palettes` runs it locally.
- Palettes are authored as a few OKLCH parameters (neutral hue/chroma, accent hue/chroma/lightness, optional status hue shifts). Neutral steps reuse the exact lightness of the current graphite ramp, so hierarchy and contrast carry over; accent text and focus colors are solved for ≥4.6:1 and ≥3:1 rather than hand-picked.
- The explorer reads token values back from the rendered frames and shows WCAG checks plus a brand-vs-status distance (ΔE OK ×100). Measured: the current amber sits only 15 (light) / 14 (dark) from warning orange; every alternative's accent-to-warning distance is ≥ 20. All 7 alternatives pass the 20 contrast pairs checked in both modes; the weakest separation left is Spruce vs. success green (14, light), noted in its description rather than tuned away.
- Challenges: iframes share one origin, so they would share the app's saved theme (`localStorage`). Each frame keeps that key in memory. The app moves focus to `<main>` on route change, so frames only allow programmatic focus while they have focus, so they never steal it from the explorer. Messaging is verified by sender window, so it also works in sandboxed hosts with opaque origins.

### Palette study, round 2: accent only
- Feedback: tinted canvases were coloring the perception of each accent. Added an **Accent only** study: one shared foundation (white surfaces, cool-neutral gray canvas `#f3f4f6`, lifted neutral charcoal `#111213` / `#1b1c1d` in dark), with Cobalt, Indigo, Iris, Spruce, Monochrome Ink and the current amber for reference. A script confirmed that only the accent family, focus and (for three options) info tokens differ between options.
- Finding: no single info hue works with a blue or violet brand. A sweep of info hues from 180° to 350° found none that stayed ≥15 ΔE from every accent *and* from success, warning and danger; a low-chroma slate info read as the neutral badge (ΔE 5). Resolution: success, warning and danger never change; info adopts the accent hue for Cobalt, Indigo and Iris (a common pattern in blue-branded systems, and info and brand both signal neutral emphasis), and stays standard blue for Spruce and Ink.
- The contrast audit caught Indigo's dark-mode pressed state at 3.8:1 (label on fill); lightening the dark fill fixed it. All six options now pass 21 contrast pairs in both modes.

## Monochrome Ink becomes the default theme (D13)
- Owner chose Monochrome Ink on the shared neutral foundation from the accent-only study.
- Token architecture is now three layers: primitives (`gray`, `ink`, status ramps), a **brand layer** (`tokens/brand.css`, eight `--kl-brand-*` variables per theme) and semantic tokens. Semantic accent and focus tokens read only from the brand layer, so a future accent is a one-file change with a documented contrast contract. No component files changed.
- Verified that the shipped CSS resolves to exactly the approved study values: all 46 color tokens in both themes, scripted against the study's generator.
- Kept the explorations intact: the original Basalt palette is now a frozen snapshot, and the study marks Ink as the chosen option.
- Checks: typecheck, 82/82 story tests with axe on every story (light and dark stories), Storybook build, plus screenshots of the app and key components in both modes and keyboard focus rings in both modes.

## Styling review (approved and shipped, D14)
- Owner asked for a typography, spacing and component styling review before Figma, with selection states flagged after the Ink switch.
- Measured the problem: a selected row was ΔE 1.2 from a hovered row and 2.8 from the surface; in dark mode hover darkened rows while selection lightened them.
- Prototyped 15 changes on `proposal/styling-review`: selected rows get a fill plus a 2px leading accent rule, a `row-hover` token, a stronger selection fill in the brand layer (accent-text moved to ink-700 to keep the 4.5:1 contract), solid selected tab counts, an outlined accent badge, sentence-case section headings, one metric size, aligned sidebar header and page actions, a 32×20 switch, concentric popover radii, 1.75 icon strokes and flat filled buttons. 82/82 story tests with axe pass on the branch.
- Presented as before/after renders in both modes for owner approval; two questions left open (table header band, dark alert fills).
- Owner approved all 15 changes; chose a more distinct table-header band matching the page background, and kept dark-mode alert colors for later. Merged to `main` with Foundations docs updates: state tokens on the Color page, a type Roles table, and an Icons section (sizes, 1.75 stroke, concentric radii).

## Case study revision (2026-12-17)
- Owner asked for a critical review of the published case study. It scored 6/10: an illustrative hero with a variant that doesn't exist, inconsistent section numbering, little real visual evidence, the Console hidden behind a click, a Figma section that undersold the library, and a Button demo bug.
- Owner's direction: real high-resolution evidence over recreations; keep the Vercel-inspired hero but build it from real components; center the story on the owner's move from product design into design engineering, with AI-assisted development as an important part rather than the whole; keep a simplified ecosystem overview and a compact stack; show the Console without interaction; keep demos supplementary; keep the portfolio's editorial styling; attribute contributions accurately.
- Built a `Foundations/Showcase` story composed only of shipped components and tokens, and used its render as the hero.
- Captured real evidence at DPR 2: the Console in light and dark, Storybook docs, the accessibility panel and an interaction test, and before/after builds from git history (original amber at `1712205`, Ink before the styling review at `241159a`).
- Rebuilt the page as eight consistently numbered sections, with a "What I did / What Claude Code did" split, a progression timeline with a learning note per step, a token anatomy table, API conventions, the verification table, the Figma library, and the Console.
- Rendered review on desktop (1440) and iPhone 13 found and fixed: the fixed chapter nav overlapping the hero meta, missing paragraph spacing, unreadably small Storybook shots (cropped), an upscaled Figma image (capped at native size), tables cut off on mobile (stacked with labels), and the reflection squeezed into a narrow column on mobile.
- Hosted unlisted at `/keyline/case-study/` (noindex, not linked) so the portfolio repo stays untouched until the owner approves.
- Corrected the Figma variable naming in `figma/README.md` and D15: the library uses `fg/fg-muted`, not `fg/muted`.
- Owner feedback on the revision: the page sat left of center, and text and screenshots were too small. Centered everything on one column, with the chapter nav as a slim numbered rail where the full box doesn't fit. Raised supporting text to 14–16px (captions, tables, diagram labels, timeline). Re-cropped every screenshot from the 2x originals to the part that matters and showed them one per row, so UI text renders near real size, and added tap-to-enlarge for phones. Found and replaced a bad Button docs capture whose live-example canvas had rendered black.
- Trimmed the page at the owner's request (desktop height 18,900 → 16,900 px): moved the Console up to section 02 so the product appears right after the intro, condensed the progression timeline into a five-column strip that keeps each lesson, cut the who-did-what lists to three items each, dropped the audit log screenshot (it repeated the Identities table), and cropped the Color, Typography, Button docs and interaction-test shots tighter.
- Owner preferred keeping interactive elements, and asked for lighter attribution phrasing. Added four live demos running real code: Button states with a theme switch, a selectable DataTable beside the selection before/after, an accent switcher that applies the palette study's six accents to real components (new `Foundations/Accent switcher` story; axe clean for every accent in light and dark), and the live Console open in its section (link on phones). Added a 12-second keyboard-only recording of creating an identity. Copy edits were deliberately small: a clearer dek, the owner as the subject where the decision was theirs, per-section attribution lines removed (the upfront panel remains), and two headings made specific.
- Found while checking: the dark Amber accent sits visibly close to the warning alert, which the switcher now lets readers see for themselves.

## Case study: image dialog and hero links
- Removed the hero "Source code" link at the owner's request.
- Screenshots now open in the same in-page image dialog as the other portfolio case studies (same markup, zoom controls and styles), not in a new tab. Images are keyboard-operable (Enter/Space), Escape or the backdrop closes, and focus returns to the image.
- Trimmed the case study at the owner's request: removed the API conventions table (now one sentence in the Components intro), the Create identity screenshot and the Figma DataTable image. The Figma Button image is now a single, width-capped figure.
- Second trim: the live Button demo now stands alone (the Storybook docs screenshot is gone; its link goes to the Button docs page), and the Figma counts table became one sentence in that chapter's intro.
- Replaced the low-res Figma images with the owner's 2x exports (Identities, Button) and added the Figma Color foundations page (cropped above status colors) in place of a variables-panel screenshot.
- Case study batch (owner-approved list of eight):
  - Console intro now says plainly that it is a made-up product for a fictional company. Desktop shows the live app only; phones show the screenshots only.
  - Technology strip has gray logos (Simple Icons, CC0, inline SVG). React Aria, Playwright and axe have no Simple Icons entry, so they get a neutral two-letter mark instead of an invented logo.
  - "Why monochrome?" opens with the amber first pass, labels the pair "First pass · Amber" and "Shipped · Monochrome Ink" with color chips, and shows them side by side, cropped to the button and warning.
  - Selection before/after cropped to the four rows around the selection and placed side by side.
  - Figma Identities image removed (it duplicated the Console screenshot); the intro mentions the rebuilt screen instead.
- Color range: the Storybook Color page's primitive ramps now carry their job (Neutral, Accent, Success, Warning, Danger, Info), and that section leads the Foundations chapter as "The whole palette". "Why monochrome?" adds first-pass vs shipped palette rows built from the real token values (graphite + amber, then gray + ink); git history confirms the four status ramps are byte-identical across both builds. The Figma Color crop now shows accent and status instead of surfaces.
- Homepage placement mockups (nothing applied to the live portfolio): explored a 2–3 grid for the PTC work with a dark full-width Keyline feature, then a compact Keyline row. The owner chose to keep the existing homepage layout, since it has been working in interviews, and add only the compact Independent Work row under the PTC stories. Both sets are saved in `docs/case-study/homepage-mockups/` (scripts plus screenshots at desktop, tablet and mobile).
- Homepage: the owner asked for Keyline at the same scale as the PTC case studies, with the separate Independent Work section providing the distinction. The mockup now reuses the site's own project card (image left, text right); thumbnail, title, description and spacing match SSO at 1440, 1280, 1024, 834 and 390px. Saved as `homepage-mockups/independent-full-scale/`.
- Homepage: the dark Keyline thumbnail panel felt heavy, so two lighter options were mocked up: the image straight on the ivory page, and a light gray panel with the image enlarged to the full thumbnail width. Saved in `homepage-mockups/independent-full-scale/thumbnail-options/`.
- Homepage: the owner chose the light gray thumbnail (option B), asked for a softer shadow, and shortened the description to "A self-directed exploration of code-first design systems, from visual foundations to working components." Saved as `homepage-mockups/final/`.
- Homepage paste-in written (`homepage-mockups/final/paste-in/`: `section.html`, `v15.css`) with steps in `homepage-card.md`. Tested by injecting exactly those files into the live homepage: the Keyline card matches the SSO card at all five widths, no overflow, no page errors. Not applied; the owner pastes it in.
