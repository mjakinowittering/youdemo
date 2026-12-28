# CLAUDE.md

The always-on core for YouDemo: invariants, the stack, the data model, and
cross-cutting conventions. Follow it precisely; do not deviate without explicit
instruction.

YouDemo is a browser-only screen and webcam recorder, deployed to GitHub Pages.
Record your screen with a webcam bubble, trim it in the browser, download a
`.webm`. No backend, no SSR, no routing library. The bar is **the user's
recording is never lost or corrupted, and nothing leaves their device**: favour
correctness and durability over cleverness.

<!-- lore:core/principles -->

## Principles

They apply to code and to guidance (this file, the skills, the docs, the README)
alike.

- **Keep it simple**: the plainest thing that works; no cleverness to save a
  line.
- **You aren't gonna need it**: build for today's requirement, not a guessed
  one; no speculative options, abstractions or documentation of what the code
  already shows.
- **Don't repeat yourself**: one home per rule, fact or helper; elsewhere, point
  to it. Where each kind of fact lives is below.
- **Kaizen**: leave it a little better. Fix what's stale or wrong in whatever
  you touch, in small steps, rather than saving it for a rewrite.

<!-- /lore:core/principles -->

---

<!-- lore:core/docs -->

## Where things are written down

Each kind of knowledge has one home. This file stays short because the depth
lives elsewhere:

| What                                                          | Lives in                     | Read it                      |
| ------------------------------------------------------------- | ---------------------------- | ---------------------------- |
| Always-on rules, the stack, the data model                    | this file                    | always                       |
| What a feature does and why: behaviour, states, its own rules | `docs/features/<feature>.md` | before changing that feature |
| How to build in a domain: patterns, worked examples           | `.claude/skills/<name>/`     | before work in that domain   |
| How it looks: the boards are the source of truth              | `docs/design/`               | before any visible change    |
| Setup, commands and the Todo list                             | `README.md`                  | when setting up or planning  |

- **A rule that only matters inside one feature goes in that feature's doc**,
  not here. The index of feature docs is `docs/features/README.md`
  (`feature-docs`).
- **A feature doc is the what and why; a skill is the how.** A change to how a
  feature behaves updates its doc in the same PR.
- **Shared guidance comes from lore.** `.lore.json` lists the files and blocks
  lore manages, including the marked blocks in this file. Improving one is
  welcome: `lore push` offers the change to every project (`lore-sync`). A fact
  true only of this project goes in a project file instead: outside the lore
  blocks here, or in a skill's `project.md` (`writing-skills`).

<!-- /lore:core/docs -->

---

<!-- lore:core/skills -->

## Skills

Claude Code lists every skill, lore's and this project's own, with when to load
it. **Load the matching skill before substantive work in its domain.** Where a
skill folder holds a `project.md`, read that too: it carries this project's
specifics, and any rule it overrides under `## Overrides`.

<!-- /lore:core/skills -->

---

## Stack

- SvelteKit with `adapter-static`, Svelte 5 runes, TypeScript, npm
- Tailwind v4 (CSS-first), shadcn-svelte, Hugeicons, Figtree
- Paraglide, one locale (`en`)
- Capture: canvas and `MediaRecorder` in Workers, fix-webm-duration
- Export: Mediabunny, copying packets
- Background blur: `@mediapipe/tasks-vision`
- Tests: Vitest (node, browser and storybook projects), Storybook,
  `npm run compare` against the boards, Playwright E2E
- ESLint and Prettier; GitHub Pages

## Data model

The shapes are in `src/lib/types.ts`. `+page.svelte` owns every piece of app
state and moves through `AppState`:

```
check -> setup -> countdown -> recording -> review -> editor
                     ^ cancel |                 |  ^
                     +--------+   Record take N +--+ Back to review
```

- **`Take`**: one take's WebM `Blob` and its length in seconds. A recording is
  `Take[]`, saved to OPFS as each one ends (`persistence`).
- **`DeletedRange`**: a span cut in the Editor, in seconds of the joined video.
  The one shape the Editor, the export and `+page.svelte` share.
- **`EditorPhase`**: the Editor mounts once and moves through `joining`,
  `ready`, `exporting` and `failed`.

The full transition table, the camera lifecycle and the reset contract are in
`app-shell`.

---

<!-- lore:core/code -->

## Code

- TypeScript, strict. No `any`: use `unknown` and narrow. Explicit return types
  on exported functions.
- A constant, type or function that already has a home **is imported from it**,
  never retyped. A second copy is a divergence waiting for the next edit.
- No `console.log` in committed code; `console.error` only for genuine,
  otherwise-invisible failures.
- A fire-and-forget promise (`void doThing()`) always carries a `.catch`.
- **Prose follows `house-style`**: British English, no em dashes, never an
  invented figure. Load it before writing copy, docs, comments or guidance.
- Formatting, import order and class order are Prettier's job. A PostToolUse
  hook formats each file after it is edited; never hand-sort.

<!-- /lore:core/code -->

### Code in YouDemo

- Nothing in hot paths: no logging per frame or per export.
- **Storage keys** match `/^yd[A-Z][a-zA-Z0-9]*$/` (the inventory is in
  `persistence`).
- **One composite per screen frame as it arrives, in a Worker**, never on a
  timer of our own; **`setInterval`, not rAF**, for the timer that stands in
  while the screen is still. **Opaque canvases** (`{ alpha: false }`) wherever
  frames are drawn for encoding. Why: `capture-pipeline`.
- **Export copies packets**: never a real-time replay, and never reintroduce
  ffmpeg or WASM transcoding without reading the history in `video-export`.

<!-- lore:web/ui -->

## UI

- All UI copy goes through Paraglide (`m.*`), errors included (`i18n-messages`).
- **Draw before building**: any change a user will see gets an ASCII wireframe
  the user approves first (`ascii-wireframes`), unless an approved board in
  `docs/design/reference/` already draws it.
- **Match the boards**: anything with a board is checked with `npm run compare`
  until every row reads 0 pixels, and the whole run exits 0 before committing
  and handing over (`design-reference`).

<!-- /lore:web/ui -->

### UI in YouDemo

- Tangerine (`yd-accent`) is the one accent and is never text; **danger**
  signals destruction (`tailwind-theme`). Light only for now.
- **No hand-written CSS.** Tailwind classes only; the exceptions are `@theme`
  token definitions and SVG-only properties.
- shadcn-svelte primitives restyled through the tokens (`ui-components`); icons
  are Hugeicons through `Icon.svelte`. `src/lib/components/ui/` is generated:
  never hand-edit it.
- **No global keyboard shortcuts**: no `document` or `window` keydown listeners,
  no shortcuts panel. Element-level `onkeydown` for Enter and Space on clickable
  non-buttons is required for a11y and is not a shortcut.
- Branding: the **YouDemo** wordmark in Figtree beside the app icon; download
  filename `youdemo-YYYY-MM-DD-HHMMSS.webm`.

<!-- lore:svelte/svelte -->

## Svelte

- Svelte 5 runes only (`$state`, `$derived`, `$effect`, `$props`, `onclick`):
  never `writable` stores, `$:`, `export let` or `on:click`.
- **Use the Svelte MCP on any Svelte file you write**: `list-sections`, then
  `get-documentation` for the relevant docs, then `svelte-autofixer` until it
  returns no issues. Never `playground-link`.
- Every `.svelte` file uses `<script lang="ts">`.
- **Components are pure functions of their props**: state comes down, intent
  goes up as callbacks, so every state can be a story (`storybook`).
- **A client store** exposes public `$state` read directly and derived values as
  getters, keeps the rest in `#` private fields, and catches an async failure
  into an `error` field rather than throwing it, so a component shows the
  failure from state.
- Vitest suites live in `src/tests/`, mirroring `src/lib/` and importing their
  subject through `#lib/…` (`$lib/…` before SvelteKit 3); never beside the
  module. `#lib` is a package import map, so every import names the file itself:
  `#lib/utils/format.ts`, `#lib/components/Button/index.ts`. Storybook stories
  live in `src/stories/`, mirroring `src/lib/components/`. A board points at the
  story that already draws its state; one written only to render a board sits
  under `Visual/` (`design-reference`).
- A custom `onsubmit` handler calls `event.preventDefault()`, or the browser
  reloads the page and the async handler never completes.

<!-- /lore:svelte/svelte -->

---

<!-- lore:core/workflow -->

## Workflow

- **Plan against the current `develop`**: check `git status`, then
  `git switch develop && git pull --ff-only` before exploring for a plan (`todo`
  holds the plan's shape).
- **Designed on Claude.ai, built in Claude Code**: a feature talked through and
  drawn on Claude.ai reaches Claude Code as a pushed branch with a `HANDOFF.md`
  plan, picked up from a kickoff prompt (`handoff`).
- **One branch per plan**: `feature/…`, `bug/…` or `docs/…`, cut off `develop`
  as the plan's first step. PRs target `develop`; `main` is production and only
  moves in a release (`branch-and-commit`).
- **Before committing**: `npm run format`, `npm run lint`, then the project's
  check and test scripts, all clean.
- **CI checks every PR**: the stack's `ci.yml` and web's `compare.yml` run the
  same checks again, and a PR merges only once they pass.
- **Hand over** by listing every file created or modified, and any assumption
  the request didn't make explicit. Kaizen fixes in files you touched are
  welcome: name them in the handover rather than slipping them in.
- **Scripted edits must assert their target matched.** The format hook reformats
  files, so a `sed` or `python` replace written against a remembered shape can
  silently match nothing. Re-read the file, assert the old text is present, and
  re-read the result.

<!-- /lore:core/workflow -->
