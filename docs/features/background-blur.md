# Background blur

Blurs what is behind the person in the webcam bubble, on the device, in real
time. It is a privacy control.

## Behaviour

- **Blur on or off** from the dock, with three intensities from its menu: Light,
  Default and Heavy (a 4, 10 or 20px blur of the background).
- While it starts (the model and WASM load), the bubble dims the raw preview
  under a spinner, on Setup and Review.
- Changing intensity applies at once, without restarting.
- With the camera off, Blur is disabled but keeps its setting; turning the
  camera back on, or picking another camera, brings blur back as it was.
- Blur on and its intensity are remembered across visits (`ydBlurOn`,
  `ydBlurIntensity`).

## Rules

- **What the user sees is what is recorded**: the preview and the recorder use
  the one blurred stream.
- **A take never starts unblurred while blur reads on**: the recording waits for
  a processor still starting, so blur is in from the first frame.
- **Everything runs on the device**: the model and the WASM are served from the
  site itself, never a CDN.

## Lives in

- `src/lib/blurProcessor.ts`, `blur.worker.ts`
- `src/lib/components/Recorder/Control/BlurControl.svelte`
- Skill: `background-blur`. Board: `components/capture-dock`.
