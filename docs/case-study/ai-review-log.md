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
