# Roadmap

**Status (2026-12-16):** blocks 1–8 done in one day; block 9 (publish) in progress. Combobox and Drawer deferred.

## Original plan (1–2 days)

## Day 1
| Block | Output | Owner input |
|---|---|---|
| 1. Direction | Pick name, visual direction, app concept (`explorations/directions.html`) | **Decide** |
| 2. Foundations | Primitive + semantic tokens (light/dark), Tailwind mapping, fonts, Storybook theme toggle, token docs pages | Review |
| 3. Template component | Button + IconButton built to full standard; becomes the pattern for all others | **Review closely** |
| 4. Form controls | Field anatomy, TextInput, Checkbox, Switch, Select | Review |
| 5. Feedback | Badge, Alert, Tooltip | Review |

## Day 2
| Block | Output | Owner input |
|---|---|---|
| 6. Overlays + navigation | Dialog, DropdownMenu, Tabs (+ Toast if time allows) | Review |
| 7. DataTable | Sorting, selection, filtering, pagination, empty/loading states | Review |
| 8. Example app | App shell (sidebar, breadcrumbs), 2–3 screens, mock data | **Decide screens**, review |
| 9. Ship | GitHub repo, Pages deploy (app + Storybook), README, metrics, case study draft | Create repo |

Supporting pieces added as needed: Spinner, Skeleton, EmptyState, Card, Kbd, Avatar, layout helpers.

## Stretch (after day 2)
Toast, Combobox, Drawer, Figma library (foundations + representative components), Chromatic visual regression.
