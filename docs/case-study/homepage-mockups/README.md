# Homepage mockups

Mockups for adding Keyline to the portfolio homepage (mdunkelman.github.io). Nothing here has been applied to the live portfolio. Each `mockup.js` injects markup and CSS into the live homepage in memory with Playwright and saves screenshots to `out/`. Run it with `node mockup.js` from a folder where `playwright` resolves.

## final/ (approved direction)

The independent-full-scale layout with thumbnail option B: a light gray panel (#e7e6e2), the image filling the full width of the thumbnail, and a softer shadow. Description: "A self-directed exploration of code-first design systems, from visual foundations to working components." Not yet applied to the portfolio.

## independent-full-scale/

The existing homepage, unchanged, with a separate Independent Work section under the PTC case studies: a thin rule and label, then Keyline as a regular project card using the site's own `.home-project` markup and styles. The thumbnail, title, description and spacing match the PTC cards at every width (measured against SSO). The image is on the left and the text on the right, with a dark thumbnail panel. On mobile it stacks text then image, like the other cards.

## compact-independent/ (earlier option)

The existing homepage, unchanged, with a compact Independent Work section under the PTC case studies: a thin rule and label, then one horizontal row with a dark Keyline thumbnail on the left and the label, title, description and "Explore project ↗" on the right. The thumbnail is about a third of the content width. At 1300px and wider the title and description are larger. On mobile the row stays horizontal with a small thumbnail.

## grid-2-3/ (kept for later)

An alternative layout for the whole work section. SSO and Developer Portal sit in a top row of two and the other three case studies in a row of three, with labels, titles, descriptions and CTAs aligned row by row. SSO moves to first place (numbered 01), gets a lilac thumbnail panel, and its screens are enlarged 12% on tablet and desktop. The compact Keyline row sits underneath. Set aside in favour of the existing layout, which has been working well in interviews.

### independent-full-scale/thumbnail-options/

Two lighter treatments for the Keyline thumbnail, replacing the dark panel. Layout, typography and spacing are unchanged. Run with `V=a node mockup.js` or `V=b node mockup.js`.
- **a-ivory:** no panel; the image sits directly on the page background with a soft shadow.
- **b-gray:** a light neutral gray panel (#e7e6e2) with less padding, so the image fills the full width of the thumbnail.
