# ASCII wireframes: YouDemo

- **The states to draw** come from the state machine (`app-shell`):
    - `check`: the blocking phone screen, and the limited one ("Continue without
      them")
    - Setup on a first visit and returning; camera off; blur on
    - the countdown, and Recording with its REC pill
    - Review with the share live and ended, and its discard dialog
    - the Editor joining, at rest, trimming with a selection, exporting,
      exported and failed, and its dialogs
    - the crash-recovery entry, which skips Setup and lands in the Editor
- **Where a shared part is hardest to fit**: Setup with the dock and the webcam
  bubble at a narrow width, or the Editor's frame strip.
- **Icons** are Hugeicons: name the real one under the drawing (`MicOff01Icon`,
  `Delete02Icon`).
- **Data flows worth a sequence diagram** move a recording between
  `+page.svelte`, `recorder.ts`, OPFS (`crashStore.ts`) and `videoStitcher.ts`.
  Name the shapes: `MediaStream`, `Blob`, `Take[]`, `DeletedRange[]`.

```
User   +page.svelte     recorder.ts    crashStore (OPFS)   videoStitcher
  |          |               |                 |                 |
  |- Stop --->               |                 |                 |
  |          |- stop() ------>                 |                 |
  |          <- Blob --------|                 |                 |
  |          |- saveSegment(i, Blob) ---------->                 |
  |          | takes: Take[], state = review   |                 |
  |- Edit --->               |                 |                 |
  |          |- stitchSegments(Blob[]) --------------------------->
  |          <- editorBlob: Blob -------------------------------|
  |          | state = editor                  |                 |
```

- A crash-store failure is swallowed: OPFS unavailable or over quota means no
  crash protection, never an error the user sees (`persistence`). Draw that,
  not a rejection.
- Export is a phase of the Editor (`renderEditedVideo(Blob, DeletedRange[])`),
  and its failure shows in place in the stage, not on the global `ErrorScreen`
  (`video-export`).
