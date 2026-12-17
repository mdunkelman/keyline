# Homepage placement (paste-in for the owner)

> Applied 2026-12-17 as portfolio commit 382d2c0 on `master`, with the owner's explicit one-time permission. Revert with `git revert 382d2c0`.

The portfolio repository is not modified from this project. The owner pastes these changes in.
Approved mockup: `homepage-mockups/final/`. Code: `homepage-mockups/final/paste-in/`.

Keyline sits in its own Independent Work section under the PTC case studies, using the same
`.home-project` card as the PTC projects (image left, text right, light gray thumbnail panel).

## Steps (in the portfolio repo)

1. Copy `public/case-study/img/hero.webp` from this repo to `assets/keyline/hero.webp`.
2. Add `paste-in/v15.css` as `v15.css`, and link it in `index.html` after `v14.css`:
   `<link rel="stylesheet" href="v15.css">`
3. In `index.html`, paste `paste-in/section.html` right after the closing `</section>` of
   `<section class="home-work shell" id="work">` (before `<section class="home-principle">`).

The card links to `keyline/case-study/`, which resolves to this repo's GitHub Pages site. Linking
it from the homepage effectively publishes the case study; its `noindex` tag stays until changed.

Tested by injecting exactly these files into the live homepage on 2026-12-17: the Keyline card
matches the SSO card (thumbnail size, title size, description size and line height) at 1440,
1280, 1024, 834 and 390px; image left on desktop and tablet, text above image on mobile; no
horizontal overflow; no page errors.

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
