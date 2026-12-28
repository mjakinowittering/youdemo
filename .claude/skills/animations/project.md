# Animations: YouDemo

Every movement and its timing is set by the design, in the Motion section of
`docs/design/specs/foundations.md` and in `docs/design/specs/journey.md`. There
is no `src/lib/config/motion.ts`: there is one Svelte transition, the trim
footer's, and the rest is CSS (under Overrides).

- **The trim footer**: as trimming starts, Discard and Export slide down and
  fade out with `fly` (`y: 16`, 200ms, zero under reduced motion) in
  `Editor/EditorFooter.svelte`, while Done trimming is already in place.

## Overrides

- **Loops and the per-second drain are CSS keyframes**, registered as
  `--animate-*` tokens in the `@theme` block of `src/routes/layout.css`:
  `skeleton` (opacity 1 to 0.55, 1.4s), `drain` (the countdown arc, a third
  each second), `ping-once` (the play and pause flash on the Editor's video),
  and `pinwheel` and `pinwheel-slow` (the joining and exporting spinner, 1.6s a
  turn, 3.2s under reduced motion). The skill allows only `animate-spin` or
  `animate-pulse`, but these timings are the design's own and Tailwind's
  built-ins don't match them. A new one goes in the same block, beside its
  `@keyframes`.
- **Reduced motion uses Tailwind's `motion-reduce:` variant** for these
  (`motion-reduce:animate-none`, `motion-reduce:transition-none`), not a JS
  gate. The spinner is the exception: it slows to `animate-pinwheel-slow` so a
  long job still reads as running, and the skeleton stays still.
- **The button press is a CSS transition**: a 120ms move of `translate` and
  `box-shadow`, 2px down onto the smaller shadow, set on the buttons in
  `buttonVariants` and on `DockControl`'s pair (`ui-components`).
- **The bubble on Review grows on hover** to 160px with a 150ms ease-out CSS
  transition of `width` and `height` in `Recorder/WebcamBubbleFace.svelte`,
  and swaps size without animating under reduced motion (`journey.md`).
