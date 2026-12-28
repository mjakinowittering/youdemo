# Recording

Choose a screen, count down, record a take with the webcam bubble over it, and
record more takes on the same share until the recording is ready to edit. The
screen-by-screen copy and layout are in `docs/design/specs/journey.md` sections
3 to 6.

## Behaviour

```
setup -> countdown -> recording -> review -> editor
            ^ cancel |                |
            +--------+  Record take N +
```

- **Setup**: on a first visit, a welcome ("First time here") with three feature
  rows; otherwise "Ready when you are". **Choose what to share** opens the
  browser's picker, then the countdown. The preview shows a placeholder and the
  live webcam bubble, which can be dragged to any of eight spots.
- **Countdown**: 3, 2, 1, with a ring that drains a third each second.
  **Cancel**, or ending the share, stops the share just picked and goes back to
  Setup, or to Review if there are takes.
- **Recording**: the REC pill with the elapsed time, "Take N", the composited
  preview and **Stop recording**. Ending the share from the browser's bar acts
  as Stop.
- **Review**: "N takes, mm:ss in total". The next take's share stays live, with
  the bubble on it at the spot it will record in. **Record take N** reuses the
  share (or opens the picker if it has ended); **Change** picks another. **Edit
  and export** opens the Editor; **Discard recording** clears everything after a
  confirm.
- **The dock** (mic, camera, blur) is live on Setup and Review and locked on
  Countdown and Recording, with "Mic, camera and blur can change between takes".
  Each control says its state in a word as well as a colour: Mic or Muted,
  Camera or Camera off, Blur on or Blur off. With the camera off, Blur is
  disabled but keeps its setting for when the camera returns.
- **The bubble** is a circle with an ink outline and hard shadow. On Review,
  hover or focus grows it to 160px with "Check your framing"; the arrow keys
  move it a spot at a time.

## Rules

- **The share outlives a take**, so Record take N needs no picker. It ends on a
  full reset, on entering the Editor, or from the browser.
- **The camera is live from Setup to Review** and released for the Editor. The
  recorder never opens a camera of its own: some webcams refuse a second open.
- **What the preview shows is what is recorded**: the same bubble geometry and,
  with blur on, the same blurred stream (`background-blur.md`).
- **Every take is saved to OPFS as it ends** (`crash-recovery.md`).
- **A full reset clears** the share, the takes, the joined video, the cuts, the
  export state and OPFS, and **keeps** the mic, camera and blur settings, the
  chosen devices and the welcome flag. The camera stays live for Setup.
- The YouDemo tab is left out of the picker, so the preview isn't recorded
  inside itself. A whole-screen share with YouDemo visible still mirrors:
  accepted.

## Decisions

- **One composite per screen frame, in a Worker.** A 30 fps timer of our own
  sampled the screen's own 30 fps with a second clock, so some frames were
  encoded twice and others never (judder). Compositing on the main thread,
  beside blur, lost a third of the screen's frames. Both are now gone.
- **Recording is capped at 1920 on its longest edge.** Uncapped 1440p or 4K
  software VP9 was the main cause of renderer crashes mid-recording.
- **A keyframe on every editor cell**, so a cut can copy packets (`export.md`).

## Lives in

- `src/routes/+page.svelte`: the state machine, the share, camera and ticks
- `src/lib/components/Recorder/`: the screens, dock and bubble
- `src/lib/recorder.ts`, `compositor.worker.ts`, `composite.ts`,
  `bubbleGeometry.ts`
- Skills: `app-shell`, `capture-screens`, `capture-pipeline`. Boards:
  `screens/setup-*`, `screens/countdown`, `screens/recording`,
  `screens/review*`, `components/capture-dock`, `components/webcam-bubble`.
