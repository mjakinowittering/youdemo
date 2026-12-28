---
name: storybook
description: >-
    Storybook as the main way to see and test the UI. Every component is built
    as a pure function of its props, so every state it can be in is a story you
    can look at without running the app end to end, and every story is also a
    render test and an accessibility check in Vitest. Load when building or
    changing a component, writing or changing a story, deciding where logic
    should live so it can be tested, or running the tests.
---

# Storybook

Clicking through the app to reach a state is slow, and some states (an error
mid-save, a red alert in wave nine) are hard to reach at all. So the UI is built
to be **looked at in Storybook instead**: every state of every panel is a story,
and checking a change means opening its stories, not playing through.

Each story does three jobs at once:

- **A panel to look at**: `npm run storybook`, any state, at once.
- **A test**: the Vitest storybook project renders every story, fails on a
  render error, runs its `play` function, and runs an accessibility (axe) check.
- **A board check**: a story under `Visual/` renders an approved board, and
  `npm run compare` diffs it pixel by pixel (`design-reference`).

If `project.md` sits beside this file, read it: it names this project's Vitest
projects, themes, fixtures and anything its stories need set up.

## The design principle that makes it work

Build every component as a **pure function of its props**:

- **State comes down as props**, `$bindable` where the component changes it.
  Never read from a singleton, a store or the DOM inside a leaf component; the
  route (or one container) owns the state and passes it down.
- **Intent goes up as callback props**: `onsave`, `oncancel`, `onfire`. A
  component signals; it never reaches into the app's state or engine.
- **Time and async work run in the owner**, not the leaf: a countdown, a save, a
  load. The leaf renders whichever moment its props describe, so a story can
  show "saving", "64% done" or "failed" by passing it.
- **Even capability checks are props** (`hasSpeech`, `hasGamepad`), so a missing
  capability is a story too.

**If a state can't be shown from props in a story, that's a design smell: push
the state up.** Don't reach for mocks of the store to make the story work.

**Logic goes in plain modules.** Maths, formatting, state machines and rules
live in `.ts` files with no DOM, and are tested in Node, fast. A component that
does arithmetic inline is harder to test twice over. Anything drawn to a
`<canvas>` each frame is tested the same way: through the pure functions that
decide what to draw, not through stories (the compare masks a canvas).

## Writing stories

- **One stories file per component**, in `src/stories/`, mirroring
  `src/lib/components/` (the rule is in `CLAUDE.md`). The story imports the
  component's file directly, not its barrel.
- **One story per state that matters**: default, empty, loading, error,
  disabled, the longest real copy, and every state the feature doc lists. Name
  stories for the state, as a user would say it: `Saving`, `Save failed`,
  `Red alert`.
- **Props and fixtures only.** No real network, timers, devices or storage.
  Shared example data lives in a fixtures module beside the stories
  (`src/stories/fixtures.ts`), using real copy, never lorem ipsum.
- **Interaction goes in `play`**, asserting with `expect` from `storybook/test`
  and finding elements by role and visible name, which also checks they're
  labelled:

```svelte
<script lang="ts" module>
    import { defineMeta } from '@storybook/addon-svelte-csf';
    import { expect, fn } from 'storybook/test';

    import ShipStatus from '#lib/components/Sidebar/ShipStatus.svelte';

    const { Story } = defineMeta({
        title: 'Sidebar/ShipStatus',
        component: ShipStatus,
        tags: ['autodocs'],
        args: { onrepair: fn() }
    });
</script>

<Story name="Shields down" args={{ shields: 0, hull: 80 }} />

<Story
    name="Repair"
    args={{ shields: 40, hull: 30 }}
    play={async ({ args, canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole('button', { name: 'Repair' }));
        await expect(args.onrepair).toHaveBeenCalled();
    }}
/>
```

- Use `{#snippet template()}` inside a `<Story>` when the component needs a
  wrapper at the width it gets in the app. Use
  `parameters: { layout: 'fullscreen' }` for whole screens.
- Run `svelte-autofixer` on story files like any other Svelte file.

## Visual stories

A story that renders an approved board lives under `Visual/` (`Visual/Screens`,
`Visual/Components`), named exactly as the board's `story` entry in
`docs/design/reference/manifest.json`. It renders one `data-compare="root"` at
the board's size, marks its bands with `data-section`, and puts a
`data-compare-mask` placeholder where live media goes. The loop is in
`design-reference`.

## The Vitest projects

Vitest runs as projects in `vite.config.ts`:

| Project     | Runs in           | Picks up                                     |
| ----------- | ----------------- | -------------------------------------------- |
| `server`    | Node              | `src/tests/**/*.test.ts`: pure logic         |
| `client`    | browser, Chromium | `src/tests/**/*.svelte.test.ts`: needs a DOM |
| `storybook` | browser, Chromium | every story, through `storybookTest`         |

- **Writing a story writes a test.** A story that throws, or fails its `play` or
  its accessibility check, fails `npm test`.
- **Accessibility is enforcing**: `a11y: { test: 'error' }` in
  `.storybook/preview.ts`, so a contrast or labelling defect fails the run
  rather than sitting in the Storybook UI.
- **More than one theme? Run the storybook project once per theme.** axe only
  sees the colours the run renders in. Generate the project per theme, each with
  its own setup file that sets the theme global and puts the theme's class on
  `<html>` itself: the theme decorator applies its class from a Storybook effect
  that never runs under Vitest, so without that both runs render the default
  theme. Every story then costs one test per theme.
- `expect.requireAssertions` is on: a test with no assertion fails.
- The `.svelte.test.ts` suffix is what routes a suite to the browser. Use it for
  anything needing a DOM or a browser API, runes or not.

`npm run storybook` · `npm test` · `npm run compare`

## Setting it up in a new project

`npx sv add vitest storybook` gives SvelteKit's Storybook with the Svelte CSF
and Vitest addons. Then add `@storybook/addon-a11y`, set `a11y.test` to
`'error'`, import the app's stylesheet in `.storybook/preview.ts`, and point
`stories` at `src/stories/`. Write down anything project-specific in this
skill's `project.md`.
