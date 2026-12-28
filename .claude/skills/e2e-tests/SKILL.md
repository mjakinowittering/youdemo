---
name: e2e-tests
description: >-
    YouDemo's Playwright end-to-end suite in e2e/: real-time recordings of a
    fake screen against the production build served as Pages serves it, the App
    fixture, the barcoded fake display, and the export checks that prove a
    download is lossless and plays through. Load when adding or changing an E2E
    spec, a fixture in e2e/fixtures/ or a check in e2e/lib/, running npm run
    test:e2e, or when the E2E workflow fails on a pull request.
---

# E2E tests

The unit tests and stories cover everything a prop or a pure function can show
(`storybook`). What they can't show is a real recording: whether a take records
every frame, joins without a gap and exports byte for byte. That is this suite.
**The app has no test hooks**: a spec drives it as a user would, by role and
visible text.

## Running it

`npm run test:e2e` runs `@playwright/test` against the production build under
`/youdemo/`, served by `npm run preview` (`scripts/serve-build.ts`) the way
GitHub Pages serves it. One worker, because recording is real time. On a pull
request it runs in `.github/workflows/e2e.yml`, apart from lore's `ci.yml`, so a
slow run never hides a lint or type failure.

There is one spec per area in `e2e/`: cadence, first visit, setup, capture,
editor, export and lifecycle.

## The fixtures

- **`App`** in `e2e/fixtures/app.ts` holds every journey a spec needs:
  `recordTake`, `openEditor`, `cut`, `exportAndDownload`, and `readTakes` (the
  takes crash recovery saved to OPFS). Add a step here rather than in a spec.
- **The fake screen** in `e2e/fixtures/fakeDisplay.ts` replaces
  `getDisplayMedia` with a canvas that stamps each frame with a barcode of its
  capture time, plus a tone. `stopSharing()` mimics the browser's own bar;
  `cancel` and `noMic` cover the refusals. Camera and mic are Chromium's fake
  devices.
- The viewport is 4000px wide, so the frame strip renders every cell. `cut()`
  takes raw cell indices: cut later ranges first, so earlier ones don't move.

## The export checks

`e2e/lib/inspect.ts` and `e2e/lib/checks.ts` load Mediabunny in a bare page,
demux and decode the download and the takes, and report:

- the play duration, frame gaps and frozen frames
- which recorded moment each frame shows, read from its barcode
- the seek index and the audio length
- whether every video packet is byte-identical to the takes, which is what
  lossless means here (`video-export`)

A new export behaviour gets a check here, not a looser threshold.

## Rules

- **A known gap is `test.fail()`**, with a comment naming the fix. Remove the
  marker when the fix lands: Playwright fails a `test.fail` that passes.
- **A hidden tab can't be reproduced**: headless Chromium never hides a page,
  and Playwright turns background throttling off. The slow-machine case uses
  CDP's `Emulation.setCPUThrottlingRate` during export instead.
