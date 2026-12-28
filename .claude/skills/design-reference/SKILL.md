---
name: design-reference
description: >-
    How approved designs from Claude design live in docs/design/, how they are
    the source of truth for how the project looks, and the npm run compare loop
    that checks the build against them pixel by pixel. Load when a design export
    arrives or changes, before building anything a board draws, when adding a
    board to the manifest, or when running or reading npm run compare.
---

# Design reference

Design happens in Claude design. What it approves lands here, and from then on
**the boards are the source of truth for how it looks**. Where the code and a
board disagree, the code is wrong, unless the difference is listed under
Intended differences in `docs/design/reference/README.md`.

## The folder

```
docs/design/
  README.md            what's here, the precedence order, the design's status
  reference/
    README.md          the boards table and the intended differences
    manifest.json      every board: size, what renders it, its sections
    <name>.html        a board as standalone mark-up: measure from this
    <name>.png         the same board as an image
  specs/               optional prose: foundations, screens, components, journey
  brand/               optional: favicon, app icons, Open Graph image
  tokens.json          optional: the design tokens
```

Boards may sit in subfolders (`screens/`, `components/`) when there are many.
**Precedence when they disagree**: the boards, then the specs, then `CLAUDE.md`
conventions. Record it in `docs/design/README.md` if a project differs.

Read a board's `.html` for exact sizes, spacing, colours, borders, radii and
shadows, rather than measuring the `.png`. Open it in a browser and inspect it.

## When an export arrives

1. Put each board's `.html` (and `.png`, if exported) in `reference/`, named in
   kebab-case for what it shows: `play-red-alert`, `scores-empty`. A change to
   an existing board replaces its files under the same name.
2. If there's no `.png`, make one from the `.html`:
   `npm run compare -- --render-references <name>`.
3. Add or update its entry in `manifest.json` (below) and its row in
   `reference/README.md`.
4. Fonts and images a board loads sit beside it in `reference/` so it renders
   offline. Nothing a board loads comes from the network.
5. Any difference that is on purpose (real data where the board has
   placeholders, a live value the board froze) goes under **Intended
   differences** in `reference/README.md`, with how the compare masks or freezes
   it.

## The manifest

```json
{
    "version": 2,
    "site": { "dir": "build", "build": "npm run build" },
    "storybook": {
        "dir": ".storybook-static",
        "build": "npx storybook build --quiet -o .storybook-static"
    },
    "freeze": "",
    "boards": [
        {
            "name": "title-screen",
            "width": 1280,
            "height": 800,
            "page": "/",
            "sections": ["header", "main"]
        },
        {
            "name": "components/ship-status",
            "width": 960,
            "story": { "title": "Visual/Components", "name": "ShipStatus" }
        }
    ],
    "references": [{ "name": "screens/og-image", "width": 1200, "height": 630 }]
}
```

- **`page`** renders a route of the built site, served from `site.dir`.
  **`story`** renders a Storybook story, served from `storybook.dir`, found by
  its title and name, and opened with any Storybook `globals` it gives, as the
  URL spells them (`"globals": "theme:light"`). Each board has one or the other.
  Only the parts used are built.
- **`width`** sets the viewport; **`height`** too, or the screenshot runs the
  full page when it's left out.
- **`sections`** are compared one by one as well as whole, cropped by each
  section's own box, so a shift in one band doesn't show as a diff in every band
  below it. A name means `[data-section="<name>"]` on both sides. Where the
  board's mark-up can't carry the attribute, give selectors instead:
  `{ "contact": ["section:last-of-type", "#contact"] }`, board then build.
- **`sectionsAsBands: true`** crops each section as a full-width band instead,
  from its top to where the next one starts, the last to the end, so the gaps
  between sections and a footer after the last are compared too.
- **`freeze`** is extra CSS for both sides, for a live value the board froze
  (`.progress { transform: scaleX(0.35) !important; }`). Animations, transitions
  and the caret are always frozen.
- **`references`** are boards nothing in the build renders, such as an Open
  Graph image or a behaviour storyboard: a `name`, `width` and `height` only.
  `--render-references` renders their `.png` from their `.html` along with the
  boards', by their `data-compare="root"` or else their outermost element (style
  and script tags skipped); a plain `npm run compare` never looks at them.
- **`aria-busy="true"`** marks something the build is still drawing after the
  network has gone quiet, such as a diagram. Compare waits until nothing on the
  build is busy, and a story's play function has finished, and fails a board
  still busy after 15 seconds or whose story threw.

On either side, an element with `data-compare="root"` is what gets captured;
without one, the page is. `[data-compare-mask]`, `<video>` and `<canvas>` are
filled magenta on both sides, so live media never counts but its size and place
do, and anything drawn over it, such as a dialog, is still compared. A game's
canvas is masked this way: compare the frame around it, and test what it draws
in Vitest.

## The loop

1. Build or change the screen or component until it renders the board's state. A
   component renders from props in a `Visual/...` story; a page renders from its
   route.
2. Mark the root and sections (`data-compare="root"`, `data-section`) and mask
   media (`data-compare-mask`).
3. `npm run compare -- <name>` and open `.compare/<name>-side.png`: board, build
   and diff side by side.
4. Fix and repeat until `pixels` reads 0 for the board and every section.

Before handing over, the whole `npm run compare` exits 0. It fails when any
pixel of a board or section differs from the board's `.html`, or a board's
story, page or section is missing. `pixels` and `vsHtml` (the same, as a
percentage) compare with the `.html` rendered on this machine: drive them to
zero. `percent` compares with the exported `.png`, which carries the exporting
machine's text antialiasing, so it is a guide rather than a gate.
`COMPARE_MAX=0.5` allows up to that percentage instead, while a board's
differences are still being settled; never leave it set.

Each run starts `.compare/` afresh. It writes the build of each board as
`<name>.png`; for each board, and each section as `<name>-<section>`, the board,
build and diff side by side as `-side.png` and the diff alone as `-diff.png`;
and every row in `report.json`. A `/` in a board's name is written as `--`.

Playwright's own Chromium is used. `COMPARE_CHROMIUM=/path/to/chrome` points it
at one already on the machine instead. Node runs `scripts/compare.ts` directly,
so it needs Node 22.18 or later.

Flags: words filter boards by name; `--no-build` skips the builds;
`--render-references` re-exports each `.png` from its `.html`, for the boards
and the `references`, filtered by the same words.
