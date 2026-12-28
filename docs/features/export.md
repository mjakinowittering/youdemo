# Export

Joins the takes and applies the cuts by copying the recorded packets into a new
WebM, in the browser, then downloads it. Nothing is re-encoded unless a take
can't be copied.

## Behaviour

- **Joining** runs as the Editor opens with several takes. The joined video is
  kept until the takes change.
- **Export** asks first, in a dialog showing the length after cuts, the number
  of cuts and the file name. Then the stage shows "Exporting" and its
  percentage, every control waits, and the file downloads at once as
  `youdemo-YYYY-MM-DD-HHMMSS.webm` (local time), named when the dialog opened. A
  dismissible "Exported." notice follows.
- **With no cuts** the joined recording downloads as it is, with no exporting
  phase.
- **Failure** shows in place in the stage, never on the error screen: "Export
  didn't finish", the reason in words, Technical details, **Try again** and
  **Copy error**. The takes and cuts are untouched.
- The percentage only rises, by whole numbers, and reads 100% only once the file
  exists; the tab title shows the same number.

## Rules

- **Lossless by default**: every video and audio packet is copied byte for byte,
  restamped. An export can't drop frames or lose quality, and the file has a
  real duration and a seek index.
- **A cut starts on a keyframe**, the one nearest the cut's start; audio follows
  the same ranges so the tracks stay in sync. This relies on the recorder keying
  every editor cell (`recording.md`).
- **Re-encode only when copying can't work**: takes recorded with different
  settings (Change picked a different-sized screen), or recovered takes keyed
  too sparsely to cut. Then every take is re-encoded once, through the browser's
  own encoder, at the first take's size, letterboxed, and the copy runs as
  usual.
- **Export doesn't clear the crash store**: the takes and cuts stay until
  Discard or New recording (`crash-recovery.md`).

## Decisions

- **No ffmpeg.wasm.** Chrome's canvas recorder wrote VP9 with an alpha plane,
  which ffmpeg.wasm crashed on at the first frame, and its `-c copy` concat of
  separately recorded WebMs silently kept only the first piece.
- **No real-time replay.** The replacement played the footage back through a
  canvas and `MediaRecorder`; it re-encoded every export and dropped frames
  whenever the machine fell behind. Packet copying replaced both. Raise either
  explicitly before bringing it back.
- **Not Mediabunny's `Conversion`** for the re-encode: it dropped one frame in
  six of the recorder's output.

## Lives in

- `src/lib/videoStitcher.ts`, `remuxPlan.ts`, `stagedProgress.ts`
- `src/lib/utils.ts`: `exportFilename()`, `downloadBlob()`
- Skill: `video-export`. Boards: `screens/editor-export-dialog`,
  `screens/editor-exporting`, `screens/editor-exported`,
  `screens/editor-export-failed`.
