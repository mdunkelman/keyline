# AI-assisted development: review log

Cases where generated code or config needed correcting. Format: **what was generated → problem → fix → lesson.**

1. **Storybook init pinned `"latest"`** for several dev dependencies (`vitest`, `playwright`, `@chromatic-com/storybook`) → builds aren't reproducible and Playwright could drift from the preinstalled browser → to fix: pin exact versions; remove Chromatic until it's used. *(open)*
