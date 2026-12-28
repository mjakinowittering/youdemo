---
name: video-export
description: >-
    How YouDemo exports losslessly: videoStitcher.ts (stitchSegments,
    renderEditedVideo) copying the recorded packets with Mediabunny, the pure
    packet planning in remuxPlan.ts, the re-encode fallback, progress through
    stagedProgress.ts, and the Editor's joining and exporting phases, download
    and filename. Load when changing export, joining takes, applying cuts or
    export progress, and before ever proposing ffmpeg, WASM transcoding or a
    real-time replay.
---

# Video export

**Lossless, by copying packets: no decoding, no re-encoding, no real time.**
What export does, its rules, and why ffmpeg.wasm and the real-time replay were
removed are in `docs/features/export.md`: **read its Decisions before proposing
either**. Mediabunny reads and writes the WebM; the pure `remuxPlan.ts` decides
which packets go where.

```ts
stitchSegments(blobs, onProgress): Promise<Blob>      // takes back to back
renderEditedVideo(source, deletedRanges, onProgress)  // drop the cut ranges
// onProgress(fraction 0 to 1, step: 'reading' | 'reencoding' | 'writing' | 'saving')
```

`stitchSegments` returns `blobs[0]` unchanged for one take;
`renderEditedVideo` returns `source` unchanged with no cuts, or when every frame
is cut.

## How a cut lands

A copied stretch must start on a keyframe, so **cuts rely on the recorder
keying every editor cell** (`capture-pipeline`). `cutPlan` starts each kept
range on the keyframe nearest its start (within about 0.1s, either way) and
ends it exactly; audio follows the same snapped ranges. `joinPlan` places each
take where the one before ends (the later of its last video and audio packet).
Both are in `remuxPlan.ts`, tested in `src/tests/remuxPlan.spec.ts`.

## The re-encode fallback

`needsNormalising` flags takes that can't be copied: different encoder settings,
or `maxKeyframeLag` (the longest a frame sits after its keyframe) over two
cells. A stall with no frames in it doesn't count. Then **every** take is
re-encoded once, first, and the copy runs as usual.

The re-encode decodes each frame (`VideoSampleSink`), redraws it on an opaque
canvas at the first take's size, letterboxed, and encodes it through the
browser's own WebCodecs encoder (`VideoSampleSource`), keyed every cell, with
the audio copied. Don't switch to Mediabunny's `Conversion` without checking the
different-screen-sizes E2E scenario (`e2e-tests`).

Export runs on the main thread. A Worker would only matter if the progress bar
stutters on a long recording: measure first.

## Progress

Every step reports: the scan of every packet's timing (`metadata`, by timestamp
against the file's duration), the re-encode (per frame, against the scan's
frame count), the copy (per packet), and saving (`finalize` and the Blob).

- `stagedProgress.ts` (`src/tests/stagedProgress.spec.ts`) gives each step its
  share by weight and keeps the fraction rising, reaching exactly 1 only when
  the Blob exists; its reporters nest, to split a step by take.
- The weights (`COPY_STEPS`, `REENCODE_STEPS`) are chosen before the scan from
  the encoder settings alone. Too few keyframes only shows after the scan, and
  then the rest is laid out again.
- The long loops call `yieldToBrowser()` (`scheduler.yield()`, else
  `setTimeout(0)`) so the bar repaints: an awaited resolved promise is only a
  microtask and never lets the page paint.

## In the Editor

Joining and exporting are phases of the Editor, run by `+page.svelte`
(`app-shell`); there is no separate screen.

- `+page.svelte` keeps the step and the percentage, rounded down; the tab title
  uses the same number. `Editor.svelte` turns the step into the line under the
  bar (`progress_*` messages).
- The file downloads through `downloadBlob(blob, filename)` in `utils.ts`; the
  name is `exportFilename()` (`src/tests/utils.spec.ts`), fixed when the dialog
  opened.
- The reason on the failed card is `exportFailureReason(error)` in `errors.ts`.
