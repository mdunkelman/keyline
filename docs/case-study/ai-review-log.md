# AI-assisted development: review log

Cases where generated code or config was wrong and was corrected. Format: **what was generated → problem → fix → lesson.**

1. **Storybook init pinned `"latest"`** for `vitest`, `playwright` and `@chromatic-com/storybook` → builds weren't reproducible, and Playwright could drift from the installed browser → pinned exact versions; removed Chromatic until it's used. *Lesson: scaffolding tools optimize for "works now", not "works next month".*
2. **Pending button hid its label with `visibility: hidden`** (my own first draft) → removed the accessible name, caught by axe → `opacity: 0`. *Lesson: "visually hidden" and "hidden from assistive tech" are different requirements; choose the CSS by which one you mean.*
3. **Contrast assumed, not measured:** the first token set put `fg-subtle` text at 3.5:1 and input borders at 1.8:1, and the token docs claimed 3:1 → measured every pair with a script and changed the tokens, not the components. *Lesson: put the claim in a test, or don't put it in the docs.*
4. **Select trigger rendered the whole option** (label + description) because `SelectValue` mirrors the item's content → overflowing trigger, spotted in a screenshot review → render `selectedText` only. *Lesson: visual review of rendered output catches what typecheck and tests don't.*
5. **Nested modals:** the first RevokeDialog wrapped the `Dialog` (which already renders its own overlay) in a second `DialogModal` → refactored `Dialog` to accept controlled `isOpen`. *Lesson: read the component's own implementation before composing it.*
6. **Test written against assumed data order:** app tests looked for `billing-sync` on page 1, but the table sorts by last used, which puts it on page 2 → retargeted the test. *Lesson: a failing test can be the test's fault; work out which before "fixing" the product.*
7. **TanStack Table v9** was installed by default with an unfamiliar API → pinned v8 rather than generate code against an API that couldn't be verified (decision D7).
8. **Pinned a version in `package.json` without reinstalling** → the lockfile kept the old range, so the first CI run failed at `pnpm install --frozen-lockfile` → regenerated the lockfile and verified with a local frozen install. *Lesson: reproduce CI's exact install command locally before pushing.*

### 9. Unhandled rejection from skipped View Transitions (CI only)
- **What:** The toast queue's `wrapUpdate` called `document.startViewTransition()` and ignored the returned object. When two toast updates overlap, the browser skips the first transition and rejects its `ready`/`finished` promises with `AbortError`.
- **Why it mattered:** All 82 tests passed, but Vitest failed the CI run on the unhandled rejection. It only surfaced on the faster CI runner, so it would have stayed hidden locally.
- **Fix:** Attach no-op handlers to `transition.ready` and `transition.finished`. A skipped transition is expected behavior, and the DOM update still runs.

### 10. Palette study baseline silently tracked the live tokens
- **What:** In the palette explorer, "Basalt (current)" was implemented as "no overrides", so it rendered whatever `src/tokens` held.
- **Why it mattered:** Once Monochrome Ink shipped, the "graphite and amber" reference would have quietly turned into ink, corrupting the record the case study relies on.
- **Fix:** Resolved the pre-change graphite and amber tokens from git history into an explicit snapshot. A check confirmed the study still renders the original amber (#e8a60c light, #f4bb2c dark).

### 11. Ink adoption left selection without a usable cue
- **What:** When Monochrome Ink shipped (D13), `accent-subtle` was mapped to ink-50, and table hover reused `surface-sunken`.
- **Why it mattered:** Selection was ΔE 1.2 from hover, and in dark mode the two moved in opposite directions. The trade-off was logged at the time but not fixed; the owner flagged it when requesting the styling review.
- **Fix:** D14: dedicated row and selection state tokens plus a structural leading rule. Checking the brand contract on the new fill also caught `accent-text` at 4.12:1, fixed by moving it to ink-700.
- **Lesson:** removing hue removes a state cue; states need structure, not just a different fill.

### 12. Case-study Button demo always rendered disabled
- **What:** The first portfolio case study built the Storybook URL as `isDisabled:false`. Storybook reads a bare `false` in URL args as a non-empty string, so after any control change the button rendered disabled.
- **Why it mattered:** The page's one interactive demo contradicted its own controls; found while reviewing the rendered page, not from the code.
- **Fix:** Booleans are sent as `!true` / `!false`, the syntax Storybook expects for URL args.
- **Lesson:** check the rendered result for every state a control can produce, not only the first load.

### 13. Button docs still described the amber palette
- **What:** After the switch to Monochrome Ink, the Button story docs still said "Amber fill, dark text."
- **Why it mattered:** Generated docs drifted from the tokens without any test failing; found while capturing Storybook screenshots for the case study.
- **Fix:** Rewrote it as "Solid ink fill (the accent), inverse text." Docs prose that names a color is now treated like any other claim to verify.

- **What:** The Accent switcher story, which the case study embeds as a live demo, had a `play` function that clicked Indigo, then Ink, every time the story loaded.
- **Why it mattered:** Those clicks moved focus into the iframe, so the browser scrolled the case study down to the demo, most visibly after a refresh in sections 3–5 (the owner reported it). The demo also always opened on Ink instead of its untouched default state.
- **Fix:** The embedded story no longer has a `play` function; the same test moved to a separate "Accent switcher (interaction test)" story. Rule: stories embedded on other pages must not have `play` functions.
