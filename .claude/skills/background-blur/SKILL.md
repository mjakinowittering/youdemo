---
name: background-blur
description: >-
    How YouDemo's background blur is built: blurProcessor.ts and blur.worker.ts,
    MediaPipe selfie segmentation, the per-frame compositing, the main-thread
    fallback, intensity as a blur radius, the processor's lifecycle in
    +page.svelte, and how the WASM and model are served in dev and in the build.
    Load when changing blur behaviour or performance, adding an intensity level,
    or debugging MediaPipe asset 404s.
---

# Background blur

What blur does, and the rules it keeps as a privacy control, are in
`docs/features/background-blur.md`. `createBlurProcessor(rawStream, intensity,
basePath)` in `src/lib/blurProcessor.ts` returns:

```ts
interface BlurProcessor {
    outputStream: MediaStream; // the blurred video track
    setIntensity(intensity: BlurIntensity): void;
    destroy(): void;
}
```

`outputStream` goes to both `WebcamBubble` and `recorder.ts`. `BlurIntensity`
is exported from this module, not from `types.ts`.

## In a Worker

`createWorkerBlur()` clones the camera track, reads it with
`MediaStreamTrackProcessor`, and transfers the frames to `blur.worker.ts` with
the `writable` of a `MediaStreamTrackGenerator`, whose track is `outputStream`
(helpers in `trackFrames.ts`). It resolves when the Worker posts `ready`.

`createMainThreadBlur()` is the fallback: where the browser can't hand frames
to a Worker (`canProcessInWorker()`), or the Worker posts `failed` (no WebGL 2
in a Worker, or the segmenter won't start). It is the old loop on a 30 fps
timer, which read the mask back from the GPU and wrote every pixel in
JavaScript, on the thread the recorder composited on.

## Segmentation

- MediaPipe `ImageSegmenter`, the selfie-segmentation model,
  `runningMode: 'VIDEO'`, `outputConfidenceMasks: true`, `delegate: 'GPU'`. The
  fallback tries `'GPU'`, then `'CPU'`.
- In the Worker the runtime is the **module build**
  (`FilesetResolver.forVisionTasks(path, true)`, so
  `vision_wasm_module_internal`): a module Worker has no `importScripts`.
- Use the **callback form** of `segmentForVideo`: the synchronous form may not
  fire the graph in VIDEO mode.
- There are one or two masks; the **last** is always the person.

## Per frame, in the Worker

One camera frame at a time, as it arrives; while one is segmented the track
keeps only its newest frame, so a slow pass drops frames instead of queueing.

1. `segmentForVideo(frame, ..., callback)`; the mask lives only inside the
   callback.
2. `maskPainter()` draws the mask texture (`getAsWebGLTexture()`) as alpha on
   the segmenter's own canvas. Its WebGL 2 context is created by us, with
   alpha, and MediaPipe is given the canvas, so both share one context; the
   painter puts back every piece of GL state it touches. The mask comes bottom
   row first, so the shader flips it.
3. Draw the whole frame blurred (`ctx.filter = blur(<radius>px)`) as the
   background.
4. Draw the sharp frame on a second canvas and keep only the person, with the
   mask canvas under `destination-in`.
5. Draw the person over the background and write a `VideoFrame` of it, with
   the camera frame's timestamp.

The canvases are made once and resized only when the frame size changes. The
fallback keeps its two rules: a **busy guard** (`drawFrame` returns early while
a segmentation is in flight) and **pre-allocated buffers** (a fresh `ImageData`
per frame is about 1.2MB at 640x480).

## Intensity

Intensity is the **background's blur radius only**: `light` 4px, `default`
10px, `heavy` 20px. The edge's softness comes from the confidence mask itself.
`setIntensity()` swaps the radius on the running processor, with no restart.

## Lifecycle, in `+page.svelte`

`BlurControl` is pure and owns no processor (`capture-screens`). Two effects do
the work:

1. **On `blurOn` and `webcamStream`**: create the processor and publish
   `processedWebcamStream`; the cleanup destroys it. Because it depends on the
   stream, the camera going off, a new device and leaving for the Editor all
   tear blur down, and the camera coming back rebuilds it. **Don't add
   remember-and-restore logic.**
2. **On `blurIntensity`**: persist it to `ydBlurIntensity` and call
   `setIntensity()`, inside `untrack` so nothing is recreated.

- **`blurLoading`** is true from the start of creation until the processor is
  published, creation fails, or the effect is torn down. It goes to Setup and
  Review, where the bubble dims under a spinner.
- **`startRecording()` awaits `blurReady`**, so a processor still starting is
  in the take from its first frame.
- **The `cancelled` flag matters**: the effect can be torn down while
  `createBlurProcessor` is still awaiting, and the processor it resolves with
  must then be destroyed, not published.

## Assets, served by the site itself

| Asset | Source                                                      | Served from              |
| ----- | ----------------------------------------------------------- | ------------------------ |
| WASM  | `node_modules/@mediapipe/tasks-vision/wasm`, not committed  | `<base>/mediapipe/wasm`  |
| Model | `static/mediapipe/models/selfie_segmenter.tflite`, committed | `<base>/mediapipe/models/` |

Both go through SvelteKit's `base` (passed in as `basePath`), which is what
makes them work under the Pages sub-path (`deployment`). The WASM is served two
ways:

- **Dev**: `vendoredWasmDevPlugin` in `vite.config.ts` serves `/mediapipe/wasm`
  straight from `node_modules`.
- **Build**: `postbuild` runs `scripts/copy-mediapipe-wasm.ts`, which copies
  six files (`vision_wasm_internal`, `vision_wasm_module_internal` and
  `vision_wasm_nosimd_internal`, each `.js` and `.wasm`) into
  `build/mediapipe/wasm/`.

If blur 404s, find which of the two is involved before touching the processor.
A new vendored asset needs **both**.
