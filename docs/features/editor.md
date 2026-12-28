# Editor

Play the joined recording, cut out the slow parts on a strip of frames, undo
anything, and export. The screen's copy and layout are in
`docs/design/specs/journey.md` section 7.

## Behaviour

The Editor mounts at once and moves through its phases without unmounting:

```
joining -> ready <-> exporting -> ready
                         |
                         +------> failed -> (Try again) exporting
```

- **Joining**: with several takes, "Joining N takes" and its progress over
  skeleton controls, while they are joined into one video (`export.md`).
- **Ready**: the video, the scrubber (play, pause, "mm:ss / mm:ss", seek), the
  toolbar (Trim, Undo, Redo, zoom), the overview bar of the whole recording, the
  frame strip, and "mm:ss after cuts" under it.
- **Trim mode**: click a frame to anchor, another to select the range, then
  **Remove N s**. It stays in trim mode. While trimming, New recording hides,
  and Discard and Export slide away for "Export and discard are hidden while you
  trim." and **Done trimming**.
- **Out of trim mode** a click on a frame seeks; while playing, the strip
  follows the playhead.
- **A cut marker** sits in the strip where a range was removed, with a button to
  restore it.
- **Zoom** shows 0.2, 1 or 5 seconds a frame.
- **Back to review** keeps the cuts; **Discard** and **New recording** clear
  everything after a confirm.

## Rules

- **Cuts never touch the video.** They are a list of deleted ranges; export
  copies what is kept.
- **Every change to the cuts is one undoable step**: a cut, a restore, a Remove.
  The history lives in `+page.svelte`, so it survives Back to review.
- **Everything shown runs on kept time**, never the raw video's duration.
- **No keyboard shortcuts**: no Delete key (the rule is in `CLAUDE.md`).
- Thumbnails are made only while paused: a second video seeking for them
  competes with playback.

## Decisions

- **The Editor stories render the boards' numbers as drawn**, even where they
  don't add up (`journey.md`, Decisions 4).

## Lives in

- `src/lib/components/Editor/`: `Editor.svelte` (container), `EditorView.svelte`
  (the screen from props) and its parts
- `src/lib/editorMath.ts`: time, cuts, history, zoom and strip layout
- Skill: `editor-timeline`. Boards: `screens/editor*`,
  `components/editor-toolbar`, `components/timeline`.
