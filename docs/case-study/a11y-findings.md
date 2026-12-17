# Accessibility findings

Found by automated story tests (axe and interaction tests). Each one is real and fixed.

| # | Issue | How found | Fix |
|---|---|---|---|
| 1 | **Pending Button lost its accessible name.** The label was hidden with `visibility: hidden` to preserve width, which also removes it from the accessibility tree. | axe `button-name` | Hide with `opacity: 0` instead: same layout, and the name is kept. |
| 2 | **Placeholder, shortcut and section-header text failed contrast** (`fg-subtle` 3.5–3.9:1). | axe `color-contrast` (42 instances) | Token fix: `fg-subtle` → ≥4.5:1, `fg-muted` one step darker to keep hierarchy. |
| 3 | **Input borders 1.8:1** against the field (WCAG 1.4.11 needs 3:1). Not caught by axe; found while auditing the token docs, which claimed 3:1. | Manual contrast calculation | `line-input` → 3.05–3.25:1 in both themes. |
| 4 | **Inline Select prefix broke "label in name"** (WCAG 2.5.3). React Aria names the trigger "*value label*" ("Any Status") while the visible text read "Status Any". | axe `label-content-name-mismatch`, then reading React Aria's `useSelect` source | Render the prefix as CSS generated content, so the DOM text is just the value, which is contained in the name. |
| 5 | **Filter tabs without a tab panel:** `aria-controls` pointed at nothing. | axe `aria-valid-attr-value` on the app story | Wrap the shared toolbar and table in one TabPanel keyed to the selected tab. |
| 6 | **Breadcrumbs had no landmark.** React Aria renders an `<ol>`; the `aria-label` landed on the list. | Interaction test (`getByRole('navigation')`) | Wrap in `<nav aria-label="Breadcrumbs">`. |
| 7 | **Heading levels skipped** (h1 → h3) on the Scopes tab. | axe `heading-order` | Group headings changed to h2. |

## Built in by design
- Focus is trapped in dialogs and restored to the trigger (tested). Destructive dialogs use `role="alertdialog"` and focus Cancel first (tested).
- Validation runs on submit; errors are linked with `aria-describedby`, and focus moves to the first invalid field (tested).
- Live regions: alerts that appear after an action use `role="alert"` or `role="status"`; toasts sit in a landmark region.
- Skip link; focus moves to `<main>` on route change, and `document.title` updates.
- `prefers-reduced-motion` disables animation.

## Not yet done
- Manual screen reader passes (VoiceOver and NVDA).
- Windows High Contrast / forced-colors review.

### Case study page (2026-12-17)
- **Stacked tables on mobile:** the four comparison tables were cut off at 390 px, so below 760 px they now stack as labelled rows. CSS `display: block` can drop table semantics in some browsers, so the tables carry explicit `table`/`row`/`columnheader`/`cell` roles. Found in the rendered mobile review.
- **axe (WCAG 2.2 AA rules) on the page, desktop and iPhone 13:** one result, `color-contrast` on the footer's large "MD" monogram. It is `aria-hidden` decoration from the shared portfolio footer, which WCAG 1.4.3 exempts; left unchanged and noted for the portfolio itself.
