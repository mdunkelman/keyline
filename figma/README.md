# Keyline in Figma

The Figma library is generated from this repository. The code is the source of truth; nothing in Figma is designed by hand first.

File: [Keyline Design System](https://www.figma.com/design/6vng7dTFgXURzEqP5AUU52/Keyline-Design-System) (free Starter plan).

## Pipeline

1. `node figma/export-tokens.mjs` parses `src/tokens/primitives.css`, `brand.css` and `semantic.css` into `figma/tokens.json`. It holds the primitive ramps, the semantic colors per theme (an alias such as `{ "ref": "gray/50" }`, or raw `rgba` for the overlay), the type scale, radii, spacing and the light and dark shadows.
2. Claude Code reads `tokens.json` and the component source and builds the file through the Figma MCP server with Plugin API scripts. It doesn't use a hand-maintained spec.
3. Component sizes, paddings, radii, states and copy are taken from the `.tsx` files and the live Console. They aren't re-measured from screenshots.

To regenerate the tokens after a change to the CSS:

```bash
node figma/export-tokens.mjs
```

## What the file contains

| Layer | Figma | Code |
|---|---|---|
| Primitives | collection `Primitives`: 76 variables, hidden from pickers (no scopes) | `--kl-gray-*`, `--kl-ink-*`, status ramps |
| Semantic color | collections `Keyline / Light` and `Keyline / Dark`: 49 variables each, aliased to primitives and scoped (fill, text, stroke) | `--color-*` in `semantic.css` |
| Spacing | collection `Spacing`: 18 variables (`spacing/1_5` = `calc(var(--spacing) * 1.5)`) | Tailwind spacing scale |
| Radius | collection `Radius`: 6 variables | `--radius-*` |
| Type | 16 text styles (`text-sm/medium`, `mono/text-2xs-label`, …) | Tailwind `text-*` scale and the type roles |
| Elevation | 12 effect styles (`light/shadow-md`, `dark/shadow-md`, …) | `--shadow-*` |

Every variable has its web code syntax (`var(--color-fg-muted)`), so Dev Mode shows the same names as the code.

Components are on the **Components** page. They use the React names (`Button`, `IconButton`, `DataTable/Row`) and React prop values as variant names (`Variant=secondary, Size=md, State=hover`). Icons are 38 lucide components swapped through instance-swap properties, not variants. Each component has a documentation frame ("When to use", "Anatomy", "Accessibility") that follows the Storybook docs.

## Starter-plan workaround: twin semantic collections

The Starter plan allows only **one mode per variable collection**, so a single `Color` collection with Light and Dark modes isn't possible. Instead:

- `Keyline / Light` and `Keyline / Dark` hold **identically named** variables (`surface/surface`, `fg/fg-muted`, …), each aliased to the primitive that theme uses.
- Components bind to `Keyline / Light`.
- Dark screens are produced by cloning a light screen and rebinding every paint from a Light variable to the Dark variable with the same name, and every `light/shadow-*` effect style to `dark/shadow-*`. This is the same swap the code does with `[data-theme="dark"]`.

On a paid plan, the two collections would merge into one collection with two modes, with no change to any variable name or component binding.

## Naming

- Variables keep the CSS name without `--color-`, grouped by role (`surface/`, `fg/`, `line/`, `accent/`, `status/`): `--color-fg-muted` → `fg/fg-muted`.
- Figma doesn't allow dots in variable names, so `spacing-1.5` becomes `spacing/1_5`.
- Component and property names match the React API (`isDisabled` → `State=disabled`; `variant`, `size`).
