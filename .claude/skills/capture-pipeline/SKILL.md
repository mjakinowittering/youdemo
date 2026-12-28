---
name: capture-pipeline
description: >-
    How a take is recorded in src/lib/recorder.ts: compositing each screen frame
    with the webcam bubble in compositor.worker.ts, the main-thread fallback, the
    opaque canvas, the resolution cap and window margins, MediaRecorder's codec,
    bitrates and keyframes, the audio mix, fix-webm-duration, the bubble's
    feathered mask and stream teardown. Load when changing how recording works,
    debugging a corrupt, silent, juddering or short WebM or a renderer crash
    mid-take, or changing the recorded bubble's size or position.
---

# Capture pipeline

`recorder.ts` is a module singleton: `start(options)` builds the graph and
resolves with a preview stream; `stop()` resolves with the `Take`. Why it is
built this way is under Decisions in `docs/features/recording.md`. **Each rule
below looks arbitrary and isn't: don't "clean it up".** `+page.svelte` calls it
(`app-shell`).

## One composite per screen frame, in a Worker

`start()` reads the share's and the webcam's tracks with
`MediaStreamTrackProcessor` and transfers both streams of `VideoFrame`s to
`compositor.worker.ts`, with the `writable` of a `MediaStreamTrackGenerator`.
The Worker keeps the newest frame of each (closing the one before), draws on an
`OffscreenCanvas` for every screen frame, and writes a `VideoFrame` of it to the
generator's track, which `MediaRecorder` encodes. The helpers are in
`trackFrames.ts`.

```ts
_worker = new Worker(new URL('./compositor.worker.ts', import.meta.url), {
    type: 'module'
});
tellWorker({ type: 'start', screen, webcam, firstScreen, output }, [screen]);
_recorder = new MediaRecorder(
    new MediaStream([output.track, ...audio]),
    mediaOptions
);
```

- **The timer is a stand-in, not the clock.** The Worker's `setInterval` draws
  only once the screen has sent nothing for `SCREEN_QUIET_MS` (a frame and a
  half), because a still screen sends no frames and the bubble must keep
  moving; it ticks at 30 fps until a screen frame arrives. Never
  `requestAnimationFrame`: Chrome throttles it to about 1 fps in a background
  tab. `e2e/cadence.spec.ts` counts doubled and missed frames.
- **It redraws the last `VideoFrame`, never a `<video>`**, which runs behind
  the processor and would put an older picture after a newer one. `firstScreen`
  is shown only until the screen's first frame arrives.
- **The Worker reads clones of the tracks.** `stop()` goes through
  `stopDrawing()`: terminate the Worker and stop the clones, leaving the share
  and the camera alone. The generator's track stops in `cleanup()`, after
  `MediaRecorder` has finished.
- **The fallback** (`canProcessInWorker()` false, outside Chromium): a 30 fps
  `setInterval` draws the `<video>`s on a main-thread canvas with
  `captureStream(0)` and `requestFrame()`, never `captureStream(30)`.

## The canvas

- **Opaque**: `getContext('2d', { alpha: false })`, and `alpha: 'discard'` on
  the `VideoFrame`s made from it. With alpha, Chrome encodes VP9 with an alpha
  plane (`alpha_mode: 1`), which breaks export (`video-export`).
- **Wait for `readyState >= 2`** on both video elements before sizing it
  (`videoReady()`).
- **The cap**: `cappedDimensions()` scales it so the longest edge is at most
  `MAX_DIM` (1920), with even dimensions.
- **Window margins**: a window share can bring the window's see-through shadow,
  which an opaque canvas records as black bands. When `displaySurface` is
  `'window'`, `measureMargins()` reads one frame through `blackMargins()`
  (`windowCrop.ts`, `src/tests/windowCrop.spec.ts`) at start and on the video's
  `resize`. The canvas is sized to the window without them, and only the inner
  rect is drawn. An edge is cropped only where every pixel of a line is
  near-black, and never past 12% of the frame. It reads pixels, so never per
  frame. The E2E fake can share a window with margins (`windowMargins`).

## MediaRecorder

- **Codec**, first supported wins: `video/webm;codecs=vp9,opus`, then `vp8`,
  then `h264`, then `video/webm`.
- **Bitrates**: `VIDEO_BITS_PER_SECOND` 5 Mbps (exported: export's re-encode
  reuses it) and 128 kbps audio.
- **A keyframe on every editor cell, by time**:
  `videoKeyFrameIntervalDuration: KEYFRAME_AFTER_MS`, half a frame short of
  `SAMPLE_INTERVAL`. Chrome keys the first frame at least that long after the
  last keyframe, so at 30 fps every 6th frame; a full 200ms misses the 6th by a
  hair and makes groups of 7. **Never a count**
  (`videoKeyFrameIntervalCount`): when frames come late, 6 frames span more
  than a cell and the keys drift (on the CI runner, up to 0.46s). The option
  isn't in TypeScript's DOM typings yet, hence the intersection type. The E2E
  export suite checks `maxKeyframeLag`.
- **Always `fixWebmDuration(blob, durationMs)`** before resolving, or the WebM
  has no duration and the Editor can't seek it. Its "Duration section is
  missing" console line is benign.

## Audio

System audio (the share's audio tracks) and the mic mix through an
`AudioContext` into a `MediaStreamAudioDestinationNode`, which is **never**
connected to `ctx.destination`, so nothing echoes.

- **The silent `ConstantSource` is load-bearing.** With no mic and no tab
  audio, the destination gives `MediaRecorder` an Opus track with no packets,
  and Chromium then refuses the WebM ("The element has no supported sources").
  A started `createConstantSource()` at `offset = 0` keeps samples flowing.
- Mute is a graph operation: `setMicMuted()` connects or disconnects
  `_micNode`. In practice it is fixed at `start()`, as the dock is locked.

## The bubble

`drawComposite()` in `composite.ts`, shared by the Worker and the fallback:

- **A feathered offscreen mask, not `clip()`**: the webcam frame goes onto a
  small canvas, masked to a circle by a radial gradient under `destination-in`
  (feather 3% of the radius), then onto the main canvas. A clipped circle
  leaves a seam at the cardinal points once the canvas is capped.
- **Centre-cropped to a square**, matching the preview's `object-cover`.
- **Geometry is `bubbleGeometry.ts`**, shared with the preview
  (`capture-screens`): `BUBBLE_FRAC` (0.18, the diameter) and `PAD_FRAC`
  (0.025), as fractions of the frame's height, and `bubbleCoords(pos, frame)`.
  `src/tests/bubbleGeometry.spec.ts` covers it.
- With blur on, `processedWebcamStream` is drawn instead of the raw camera
  (`background-blur`).

## Streams

- `start()` resolves with a **video-only** stream of the encoded track itself,
  not a clone, so the preview can't echo. It ends with the recorder.
- `DISPLAY_MEDIA_OPTIONS` is the one picker request:
  `selfBrowserSurface: 'exclude'`, and `frameRate: { max: 30 }` so a faster
  share doesn't double the composites.
- **The recorder owns only the mic** it opens, and stops it in `stop()`. The
  share and the webcam come in through `options` and are never stopped here.
  It calls `getUserMedia` only for the mic, never a second camera.
