---
name: ui-components
description: >-
    How UI is built from components: primitives from the project's component
    library (shadcn-svelte or Bits UI), fetched docs for exact props, one folder
    and barrel per app component, the shared Icon, EmptyState and ConfirmDialog
    scaffolds, and $props() ordering. Load when building any UI, choosing or
    adding a component, or needing exact prop names or variants.
---

# UI components

If `project.md` sits beside this file, read it first: it names this project's
component library, its style, its icon set, and its shared components.

## Primitives come from the library

Buttons, inputs, dialogs, menus, tooltips, sliders and switches come from the
project's component library, never hand-rolled. A hand-rolled control misses the
keyboard handling, focus management and ARIA wiring the library gets right.

- **shadcn-svelte**: components are copied into `src/lib/components/ui/` by the
  CLI (`npx shadcn-svelte@latest add <name> --yes`), in the style
  `components.json` names. **Leave `ui/` pristine**: the next `add` overwrites
  anything typed into it, so ESLint and coverage ignore it. Changing how a
  component looks is a call-site or token change, never an edit under `ui/`.
- **Bits UI** (headless): style each primitive once, with Tailwind and the
  project's tokens, in a thin wrapper under `src/lib/components/ui/`, and use
  the wrapper everywhere. A second, differently styled dialog is a divergence.

Only what the app renders is checked in: a component nobody imports is deleted,
not kept "in case".

**Fetch the docs rather than guessing props.** shadcn-svelte's index is
`https://www.shadcn-svelte.com/llms.txt`, each component at
`https://shadcn-svelte.com/docs/components/<name>.md`. For another library,
`project.md` gives the docs URL.

## App components

`src/lib/components/<PascalCase>/`: one folder per component or group, each with
an `index.ts` barrel that gives the files short member names:

```ts
import Root from './ShipStatus.svelte';
import Gauge from './ShipStatusGauge.svelte';

export { Gauge, Root };
```

Call sites import the namespace,
`import * as ShipStatus from '#lib/components/ShipStatus'`, and render
`<ShipStatus.Root />`, `<ShipStatus.Gauge />`. The file keeps the group prefix
(`ShipStatusGauge.svelte`) so it is findable; the barrel drops it so the markup
reads cleanly. Add the member to `index.ts` in the same commit as the file.

A folder holding one component exports it as `Root` all the same. Two places
import the file itself, never the barrel: a sibling in the same group (the
barrel would import itself), and a story or test, whose subject is that file.

## The shared scaffolds

Three things every app needs once, and only once:

- **`Icon`: every icon draws through it.** The glyph arrives as a prop
  (`<Icon.Root icon={ShieldIcon} />`). It defaults `aria-hidden="true"` in one
  place, because nearly every icon sits inside a control that is already
  labelled; an icon that carries meaning on its own takes a label. Never import
  the icon library's component directly. Use one icon set.
- **`EmptyState`** for every "nothing here" screen: an optional icon, a title, a
  description and an optional action snippet. Empty states that mean different
  things must not read alike.
- **`ConfirmDialog`** is the only confirmation; there is no `window.confirm`.
  `destructive` is about **consequence, not emphasis**: it earns the danger
  colour only when confirming loses something.

Build each the first time it is needed, not before.

## Conventions

- **Anything clickable shows the pointer cursor.** Library buttons may not set
  one, so add `cursor-pointer` to a control with an action, and to a bare
  `<button>`.
- **Never hardcode a colour.** Every colour is a token in the stylesheet
  `CLAUDE.md` names; a new one gets a token with a comment saying what it is
  for.
- **Every component gets stories** (`storybook`), one per state that matters.

## `$props()` ordering

Destructure (and mirror one to one in the type) by **semantic prominence**, not
A to Z and not required-before-optional:

1. content and identity: `icon`, `title`, `label`, `description`, `entry`
2. behaviour and config: `destructive = false`, `disabled`, `align`; defaulted
   props stay grouped by meaning rather than pushed to the end
3. `class: className` **always last**, the styling escape hatch

The semantic part is a judgement call. The mechanical part, `class` last, is
worth enforcing in `eslint.config.js`, on both the destructure and its type:

```js
{
    files: ['**/*.svelte', '**/*.svelte.ts'],
    rules: {
        'no-restricted-syntax': [
            'error',
            {
                selector:
                    "VariableDeclarator[init.callee.name='$props'] > ObjectPattern > Property[key.name='class'] ~ Property",
                message: 'The `class` prop must be the last entry in the $props() destructure.'
            },
            {
                selector:
                    "VariableDeclarator[init.callee.name='$props'] > ObjectPattern > TSTypeAnnotation > TSTypeLiteral > TSPropertySignature[key.name='class'] ~ TSPropertySignature",
                message: 'The `class` prop must be the last entry in the $props() type.'
            }
        ]
    }
}
```
