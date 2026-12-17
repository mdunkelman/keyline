# Homepage placement (draft for the owner)

The portfolio repository is not modified from this project. When the case study is approved,
paste one of these into `index.html` of the portfolio yourself.

> Update 2026-12-17: the owner has chosen a compact Independent Work row under the existing PTC section. See `homepage-mockups/compact-independent/`. The options below predate that choice; the paste-in code will be rewritten once the mockup is approved.

## Option A: an "Independent work" section after the PTC stories (smallest change)

Insert after the closing `</section>` of `<section class="home-work shell" id="work">`:

```html
<section class="home-work shell" id="independent"><header class="section-intro"><span class="eyebrow">Independent work</span><h2>Learning what happens after the handoff.</h2></header><div class="project-list">
<a class="home-project reveal" href="keyline-case-study.html"><div class="home-project-copy"><span class="eyebrow">06 / Design systems &amp; engineering</span><h3>Keyline Design System</h3><p>Tokens, React components, Storybook, a Figma library and a working console, built with AI assistance to learn how design decisions become tested code.</p><span class="link">Read case study ↗</span></div><figure><img src="assets/keyline/hero.webp" alt="Keyline design system: wordmark, type, color tokens and real components"></figure></a>
</div></section>
```

Copy `public/case-study/img/hero.webp` to `assets/keyline/hero.webp` in the portfolio, and the
case study files to wherever `keyline-case-study.html` lives (image paths are relative to `img/`).

## Option B: reframe the work section

Change the work heading from "Five connected stories from PTC's enterprise SaaS platform." to
something like "Enterprise identity work at PTC, and an independent design engineering project.",
then add the Keyline card as the sixth item in the same list.

Option B is stronger for design engineering roles; option A keeps the PTC framing intact.

## Before publishing: reader check

Ask 2–3 people (ideally one product design hiring manager and one design engineer) to read the
page, then ask:

1. In one sentence, what did I do, and what did the AI do?
2. What decision on the page do you remember?
3. Where did you stop reading, or skip ahead?
4. Did you try any live demo? Did it work and was it worth it?
5. Anything that felt overstated or unclear?

If answers to question 1 don't match the "What I did / What Claude Code did" panel, revise the
attribution wording before publishing.
