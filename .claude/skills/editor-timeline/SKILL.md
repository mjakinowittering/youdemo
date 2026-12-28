---
name: editor-timeline
description: >-
    How YouDemo's Editor is built: Editor.svelte (the container) over
    EditorView (the screen from props) and its parts (VideoPlayer, Scrubber,
    EditorToolbar, OverviewBar, FrameStrip, TimelineLabels, EditorFooter), the
    pure maths in editorMath.ts (kept time, the undoable cut history, zoom,
    strip layout, overview geometry) and thumbnail generation. Load when
    changing playback, seeking, trimming, undo or redo, zoom, the frame strip,
    thumbnails, or how cuts are represented.
---

# Editor timeline

What the Editor does, its phases and its rules are in `docs/features/editor.md`;
the copy and layout are in `docs/design/specs/journey.md` section 7, and the
boards are `docs/design/reference/screens/editor*`.

## Container and view

- **`EditorView.svelte`** draws the whole screen (breadcrumb, stage, timeline
  band, footer and the three dialogs) **from props only**, for every phase. The
  video comes in as a snippet.
- **`Editor.svelte`** is the container: it owns playback (bound to the
  `<video>` in `VideoPlayer`), trim mode and the selection, zoom, panning the
  strip, the thumbnails and the dialogs' open state, and works out every value
  shown through `editorMath.ts`. The cut history, phase and export state come
  from `+page.svelte` (`app-shell`).

## The maths lives in `editorMath.ts`

Pure, no DOM and no messages, tested in `src/tests/editorMath.spec.ts`. The E2E
specs import it straight from Node, so it must not import Paraglide, which only
exists inside Vite. Never reimplement any of it in a component.

| Export                                                    | Purpose                                                  |
| --------------------------------------------------------- | -------------------------------------------------------- |
| `computeEffectiveDuration`, `computeEffectiveCurrentTime` | raw time to kept time                                    |
| `effectiveToRawTime`                                      | kept to raw (a time on a cut's start maps past it)       |
| `resolveSeekTarget`                                       | snap out of a cut to its end                             |
| `selectionToRange`                                        | selected cells at an interval to a `DeletedRange`        |
| `cutReachesEnd`                                           | a cut leaving at most one frame after it runs to the end |
| `CutHistory`, `emptyHistory`, `currentCuts`, `addCut`, `restoreCut`, `undo`, `redo`, `canUndo`, `canRedo` | the undoable cuts; `addCut` merges overlaps |
| `ZOOM_LEVELS` (0.2, 1, 5)                                 | seconds a frame (its label is `m.zoom_label` in `Editor.svelte`) |
| `stripLayout`                                             | frames and cut markers, with their x positions           |
| `entriesInView`, `frameAt`                                | virtualising, and the playhead's frame                   |
| `overviewGeometry`                                        | the overview bar's window, cuts and playhead, in %       |
| `formatTime`, `StripItem`, `StripEntry`, `CELL_STRIDE`, `CUT_STRIDE` | formatting, the strip's types and spacing     |

The cuts are a `DeletedRange[]` at the head of the history; export copies the
kept ranges (`video-export`).

## The timeline band

- **Scrubber**: play and pause, the time, and a shadcn `Slider` styled as the
  board's native range (the root is the bordered track, with the range input's
  2px margin). The value is fed already on a 0.1 step, or the slider would
  report every snap as a seek during playback.
- **EditorToolbar**: Trim (a `Toggle`), Undo and Redo, then zoom; in trim mode
  the hint and **Remove N s**.
- **OverviewBar**: the whole recording; a click or drag pans the strip.
- **FrameStrip**: frames 80x64, each a button and a skeleton until its
  thumbnail arrives, and cut markers with a round restore button. It doesn't
  clip or scroll itself: the Editor wraps it in an `overflow-hidden` band, pans
  it with `offset` (a transform) and virtualises with `leading`. Wheel input
  pans.
- **TimelineLabels**: the start and middle of the view, and the kept length.

## Thumbnails

Made in the container. A detached `<video>` seeks to each frame's cell
(`base`) and draws it at cell size on an `OffscreenCanvas`, whose
`convertToBlob()` encodes the JPEG off the main thread (`toDataURL` blocked it
for every cell). A frame shows it through an object URL, revoked when the video
changes.

- The frames nearest the middle of the view go first, then outwards.
- Results are flushed into the `SvelteMap` in batches: 8, or every 150ms.
- Every zoom level shares them.
- **Only while paused**: generation stops while the video plays and resumes on
  pause.
