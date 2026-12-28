---
name: animations
description: >-
    How motion is done: native Svelte only (svelte/transition, svelte/animate,
    svelte/motion, svelte/easing), every duration and easing from
    `src/lib/config/motion.ts`, the two-phase sequential reveal, custom
    transitions, tweened values, and reduced motion. Load when adding or
    changing any animation, transition, slide or collapse panel, tween or
    easing. Never hand-roll CSS transitions or keyframes, and never add an
    animation library.
---

# Animations

All motion in the UI uses **native Svelte** only. Do **not** hand-roll CSS
`transition`, `@keyframes` or `cubic-bezier` for state-driven motion, and do
**not** add a third-party animation library.

If `project.md` sits beside this file, read it: it lists this project's timings
and its worked examples (the panel that reveals, the value that tweens).

Motion drawn on a `<canvas>` each frame belongs to that render loop and its own
tuning, not to this skill. This skill covers the UI around it.

Use the right Svelte primitive for the situation:

| Situation                                              | Primitive                      | Module              |
| ------------------------------------------------------ | ------------------------------ | ------------------- |
| An element **mounts or unmounts** (`{#if}`, `{#each}`) | `in:` / `out:` / `transition:` | `svelte/transition` |
| A **persistent** value changes (the element stays)     | `Tween` / `Spring`             | `svelte/motion`     |
| Keyed **list items reorder**                           | `animate:`                     | `svelte/animate`    |
| The easing curve for any of the above                  | `quintOut`, …                  | `svelte/easing`     |

Prefer `transition:`: it is bidirectional and reverses cleanly mid-flight. Use
separate `in:` / `out:` only when the two directions genuinely need different
parameters, such as different delays for a sequenced reveal.

## Shared timings: never inline a number

Every duration and easing comes from **`src/lib/config/motion.ts`**. It starts
with two exports:

```ts
import { quintOut } from 'svelte/easing';

export const motionDuration = 700; // one phase; two sequential phases = 1.4s
export const motionEasing = quintOut; // the one curve
```

Add another duration only when a movement genuinely differs, and **say why in a
comment beside it**: a small, frequent, local movement (a row opening) at 700ms
reads as the app thinking rather than responding; something that keeps pace with
something else (scrolling after speech) can't still be gliding when the next
step starts; a moment of delight should be over in under a second. Reach for the
existing export that matches the movement before adding one.

Import them everywhere, so every surface moves on one curve and can't drift. Do
not introduce a second easing or a bare `cubic-bezier` string alongside a Svelte
easing: mixing a JS easing with a CSS curve is exactly the drift this prevents.

## The two-phase sequential reveal

For a panel or rail that slides out, the **container comes first, then its
content** on the way in, and the **reverse** on the way out, with **no reflow**
of the content while the width changes. Two nested elements, each with its own
transition and per-direction `delay`:

- **Outer** element = the width. `slide` with `axis: 'x'` animates width and
  clips with `overflow: hidden`, so the fixed-width content is never squashed or
  re-wrapped. `in` delay `0`, `out` delay `motionDuration`.
- **Inner** element = the content. `fade`: `in` delay `motionDuration` (appears
  once the width has opened), `out` delay `0` (fades before the width closes).

```svelte
{#if open}
    <aside
        class="shrink-0 border-l"
        in:slide={{ axis: 'x', duration: motionDuration, easing: motionEasing }}
        out:slide={{
            axis: 'x',
            duration: motionDuration,
            delay: motionDuration,
            easing: motionEasing
        }}
    >
        <div
            class="w-64"
            in:fade={{
                duration: motionDuration,
                delay: motionDuration,
                easing: motionEasing
            }}
            out:fade={{ duration: motionDuration, easing: motionEasing }}
        >
            <!-- content at a fixed width, so it never reflows mid-slide -->
        </div>
    </aside>
{/if}
```

**The surface goes on the sliding element**: the background and border belong to
the outer element, and the fading one carries only the content. Put the surface
on the fading element and phase one opens an empty gap.

Anything else that has to move in step with the panel (a sheet that narrows as
it opens) gates on the same open state and the same timings.

## A movement no built-in covers: a custom transition

When `fade`, `fly`, `slide` and `scale` can't draw it, write a transition
function returning `css: (t) => …` rather than reaching for `@keyframes`. It is
still native Svelte, on `motion.ts` timings and `motionEasing`.

- Elements that mount together with the block around them need `in:x|global`, or
  the local intro never plays.
- `onintroend` is how an element that has finished its motion takes itself off
  the page.

## Persistent values: Tween and Spring

When the thing that moves is a persistent element whose style changes (no mount
or unmount), a `transition:` can't apply. Tween a number and interpolate it in
the style; per-`set` options give the same asymmetric phase delay:

```ts
const expand = new Tween(expanded ? 1 : 0, {
    duration: motionDuration,
    easing: motionEasing
});
$effect(() => {
    void expand.set(expanded ? 1 : 0, { delay: expanded ? 0 : motionDuration });
});
const style = $derived(
    `max-width: calc(var(--sheet-width) + (100% - var(--sheet-width)) * ${expand.current});`
);
```

`Spring` is for values that should feel physical (a needle, a dragged marker)
rather than timed.

## Indeterminate indicators: the one Tailwind exception

A spinner, an indicator that loops until the work is done, is the one case the
primitives above don't cover: transitions fire on mount and unmount, tweens and
springs move toward a target and stop. For that, and only that, use Tailwind's
own `animate-spin` (or `animate-pulse`). It is not hand-rolled and not a
library; everything **state-driven** still goes through Svelte.

Reduced motion is still gated in JS, the same as everywhere else, so there is
one idiom rather than a CSS `motion-reduce:` variant beside it. Drop the
rotation, keep the glyph, and let a text label carry the meaning: a bare spinner
says nothing to a screen reader, and nothing at all once it stops.

```ts
const iconClass = $derived(
    saving && !prefersReducedMotion.current ? 'size-4 animate-spin' : 'size-4'
);
```

## Accessibility and reuse

- **Honour reduced motion** for any non-trivial movement: gate the parameters on
  `prefersReducedMotion.current` from `svelte/motion` (a zero duration, or no
  transition).
- Duplicated motion behaviour belongs in one module both callers import. Create
  `src/lib/actions/` only when a second component needs the same `use:` action.
- Run `svelte-autofixer` (Svelte MCP) on every animated component until it
  reports no issues.
