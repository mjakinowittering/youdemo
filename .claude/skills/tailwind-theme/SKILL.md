---
name: tailwind-theme
description: >-
    Tailwind v4 CSS-first theming for YouDemo's design: the yd- tokens for
    colour, type, shadows and radii in src/routes/layout.css, how shadcn's
    variables map onto them, the tangerine accent and danger rules, why cn()
    knows the custom utilities, and the pixel-exact gotchas found matching the
    boards. Load when styling any component, picking a colour, type style or
    class, defining or changing a token, or touching layout.css.
---

# Tailwind theme

**Tailwind classes, never hand-written CSS** (the rule is in `CLAUDE.md`).
Configuration is CSS-first, with no `tailwind.config.js`: everything lives in
`src/routes/layout.css`, imported by `+layout.svelte` and by
`.storybook/preview.ts`, so stories render with the real tokens.

The values come from the approved design: `docs/design/specs/foundations.md`
says how to use them, and `docs/design/tokens.json` holds them. Where a board's
`.html` and a token disagree, the board wins: read exact values from the board,
never estimate from its `.png` (`design-reference`). Light only for now.

## The tokens

They sit in `@theme static`, prefixed `yd-` so they never collide with shadcn's
own `card`, `muted` and `accent`. `static` emits every variable, so shadcn's
mapping can point at them.

| Kind   | Utilities                                                                                                                                                                                                                                     |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colour | `yd-base` page and bands, `yd-sand` the stage, `yd-card` raised surfaces, `yd-ink` text, outlines and shadows, `yd-muted` body copy, `yd-rule` skeletons, `yd-hairline` dividers in a card, `yd-accent` tangerine, `yd-accent-tint`, `yd-danger`, `yd-danger-tint`, `yd-success-tint`, `yd-rec` the REC dot, `yd-scrim` |
| Type   | `text-display` 40, `text-screen` 28, `text-dialog` 22, `text-row` 19, `text-lead` 18.5, `text-body` 16, `text-button` 15, `text-small` 14, `text-meta` 12.5, `text-pill` 12, `text-wordmark` 19; each carries its line height, and weight and tracking where the design sets them |
| Shadow | `shadow-offset` (0 4px 0), `shadow-offset-sm`, `shadow-offset-press` (0 2px 0), `shadow-panel` (8px 8px 0), `shadow-bubble` (4px 4px 0): all hard ink, never blurred                                                                      |
| Radius | `rounded-frame` 8, `rounded-control` 10, `rounded-notice` 14, `rounded-card` 16, `rounded-panel` 20                                                                                                                                           |
| Font   | `font-sans` Figtree Variable, `font-mono` the system monospace (Technical details only)                                                                                                                                                       |

Headings in `text-screen` or `text-display` also take `text-balance`, as the
design's do. The root sets `tabular-nums`.

The `animate-*` tokens in the same block are motion: `animations` and its
`project.md`.

## Colour rules

- **Tangerine (`yd-accent`) is the one accent and is never text**: it is 2.6:1
  on `yd-base`. It fills primary buttons and progress, and draws the countdown
  arc, the overview window's edge and link underlines. Text on it is ink.
- **Danger signals destruction**: Stop, Discard, Remove, cut markers, frames
  marked for removal, and the off toggles (`danger-tint` ground, `danger`
  text).
- Every raised surface is `yd-card`, outlined in 1.5px `yd-ink`.
- **Disabled is never faded**: `base` fill, dashed `muted` outline, `muted`
  text, no shadow. It is built into `buttonVariants` (`ui-components`).

## shadcn's variables

`:root` points shadcn's variables at the tokens, so the primitives pick up the
palette: `--background` is base, `--foreground` ink, `--card` and `--popover`
card, `--primary` accent (with ink on it), `--destructive` danger, `--border`,
`--input` and `--ring` ink, `--muted-foreground` muted, and `--accent` the
accent tint. New markup uses the `yd-` utilities.

## `cn()` and `tv` know the custom utilities

`src/lib/utils.ts` extends tailwind-merge with the type, shadow and radius
names. Without that, `text-button` reads as a colour and is dropped beside
`text-yd-ink`. Restyle through `cn()` or the shared `tv`, never by joining class
strings.

## Pixel-exact gotchas

These came out of matching the boards with `npm run compare`:

- A `<button>`'s figures are proportional in the design (its `font` shorthand
  resets them), so buttons carry `normal-nums`. A link-style button's line
  height is the browser's `normal`: `leading-[normal]`, not `leading-normal`.
- Chrome draws a 1.5px border as 1px at 1x, so a box drawn inside one (a
  thumbnail, a preview) is sized explicitly as the board does, not `size-full`.
- `position: fixed` and `contain: layout` both paint an element on its own
  pixel grid, so anything at a fractional position lands a pixel off. That is
  why `ConfirmDialog` lifts bits' `contain: layout`.
