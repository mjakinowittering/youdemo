# UI components: YouDemo

- **Library**: shadcn-svelte. Installed: `alert`, `alert-dialog`, `badge`,
  `breadcrumb`, `button`, `card`, `dropdown-menu`, `progress`, `skeleton`,
  `slider`, `toggle`, `tooltip`. Adding one with `--overwrite` replaces files
  already there, such as `button`: `git checkout` those afterwards. Which part
  uses which primitive, and every icon's name, is in
  `docs/design/specs/components.md`.
- **Icons**: Hugeicons Free (`@hugeicons/core-free-icons`) through
  `src/lib/components/Icon.svelte`, at the set's own 1.5 stroke with round
  joins. It remounts when `icon` changes, because `HugeiconsIcon` doesn't redraw
  on a new one. Sizes: 20 in buttons, 18 in links and dock chevrons, 22 to 24 in
  rows, 48 on the error screen.
- **Buttons**: `buttonVariants` in `ui/button/button.svelte` holds the design's
  buttons: `primary` (tangerine), `ghost` (card), `danger`, `danger-ghost`,
  `link` (ink text, 2.5px tangerine underline), plus `default` and `outline`,
  which the generated alert-dialog parts use. Sizes: `default` 44 tall, `lg` 52,
  `icon` 44 square, `icon-sm` the round 30px restore button on a cut marker.
  Every button has the hard `0 4px 0` ink shadow and a 4px bottom margin that
  reserves it; hover moves it 2px down onto `0 2px 0`. Disabled is dashed,
  never faded.
- **Restyling** goes through the tokens (`tailwind-theme`) and classes passed
  in through `cn()`; a primitive's hard-coded children are reached with
  descendant variants (`*:data-[slot=progress-indicator]:`).

## The design parts

In `src/lib/components/`:

| Part            | Built on            | Notes                                                     |
| --------------- | ------------------- | --------------------------------------------------------- |
| `Pill`          | `badge`             | plain, sand, on, off, rec (ink, rec dot, timer)           |
| `Notice`        | `alert`             | success tint, `role="status"`; titled, or inline with X   |
| `ConfirmDialog` | `alert-dialog`      | the only confirmation; safe action first and focused      |
| `StageCard`     | `card`              | in-stage card with the panel shadow; `ProgressCard` on it |
| `ProgressBar`   | `progress`          | sized by width, not the primitive's translate             |
| `SkeletonBlock` | `skeleton`          | a `rule` block pulsing at 1.4s                            |
| `ListCard`      | none                | hairline-divided `<li>` rows, optional pinned footer      |
| `StatusList`    | `ListCard`, `Pill`  | capability rows in words                                  |
| `DockControl`   | `dropdown-menu`     | the dock's split button: toggle and chevron, one tooltip  |

- **`ConfirmDialog`** takes `tone="danger"` where the skill's scaffold says
  `destructive`. It renders in place (portal disabled), absolutely over
  `AppShell`, which is positioned, like the drawn scrim; it lifts bits'
  `contain: layout`, and its Action closes the dialog before calling
  `onconfirm`, because bits' Action doesn't.
- **`DockControl`**: the toggle's `aria-label` names its action; the pair shares
  one shadow and presses as one. The `off` tone is danger tint, `on` success
  tint, and a tone keeps its tint when the dock is locked.
- **Tooltips and menus** take their classes from `styles.ts` (`tooltipClass`,
  `menuClass`, `menuItemClass`), so the app's floating versions and a story's
  in-place ones draw alike. Tooltips have no arrow (`arrowClasses="hidden"`).
  `Tooltip` throws without a provider: the app's is in `+layout.svelte`, and
  the stories' `Sheet` and `ScreenFrame` bring their own.

## Overrides

- **Components are files, not folders with barrels.** A shared part is
  `src/lib/components/<Name>.svelte`, a screen's parts sit in `Recorder/` or
  `Editor/`, and call sites import the file (`import Pill from
  '$lib/components/Pill.svelte'`, `<Icon icon={...} />`). The app was built
  this way before lore; moving to barrels is a refactor of every import, not
  part of adopting it.
- **`ui/` has two kinds of hand edit**: a primitive's Lucide icon swapped for a
  Hugeicon (`dropdown-menu`'s radio, checkbox and sub-trigger, `breadcrumb`'s
  separator and ellipsis), and `buttonVariants` in `ui/button/button.svelte`,
  which holds the design's buttons. Re-apply them after an `add --overwrite`.
- **One Lucide icon**: `ProgressCard`'s spinner is `LoaderPinwheel` from
  `@lucide/svelte` at `strokeWidth={1.5}`, because
  `docs/design/specs/components.md` specifies it.
