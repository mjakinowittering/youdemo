---
name: ascii-wireframes
description: >-
    Draw ASCII wireframes of UI changes, and sequence diagrams of data flows,
    for the user to approve before anything is built. Load before planning or
    building any change a user will see (a new screen, component, state, or a
    moved control), whenever a flow crosses several modules, or when the user
    asks to "see it", for a wireframe, a mock-up or a diagram.
---

# ASCII wireframes

The user reads a wireframe faster than a paragraph, and one drawing catches a
misunderstanding that three rounds of prose miss. **Draw first, build second:**
any change a user will see gets a wireframe the user has approved before its
code is written. When feedback on a built screen changes the layout, redraw
before rebuilding.

An approved board in `docs/design/reference/` already is the drawing: point at
it instead of redrawing (`design-reference`). A wireframe is for what no board
covers yet.

If `project.md` sits beside this file, read it: it lists the states this
project's screens go through, and the screen where shared parts are hardest to
fit.

They're often read in the VS Code chat panel, where only plain ASCII is reliably
one column wide: box-drawing characters render narrower than letters, and symbol
glyphs render wider or narrower again, so a row containing any of them drifts
out of line. **Draw with printable ASCII only.**

## What to draw

- **Every state, not just the happy one**: empty, loading, error, disabled, and
  whatever states the feature doc lists. They are where the surprise hides.
- **Before and after** for a change to something that exists. Label them
  `BEFORE` / `AFTER`.
- **The neighbours.** Draw enough of what surrounds the change to show where it
  sits and what it pushes aside. Where a thing lives is as much the design as
  how it looks.
- **Real copy and real icons.** Use the actual strings from `messages/en.json`,
  never lorem ipsum. Name an icon with a short ASCII word in brackets
  (`[refresh]`, `[trash]`, `[x]`), and name the real icon in a note underneath.
- **Every screen it touches.** A shared part gets drawn where it's hardest to
  fit.

## How to draw

Each wireframe goes in a fenced code block with no language, about 90 columns
wide or less, one region per drawing.

### Vocabulary

| Element                | Draw as                                              |
| ---------------------- | ---------------------------------------------------- |
| box border             | `+` corners and junctions, `-` across, `\|` down     |
| separator inside a box | `\|  ------  \|`, inset so it isn't read as a border |
| button                 | `[ Label ]`                                          |
| icon / icon button     | `[folder]`, `[x]` (the real icon named in the notes) |
| text input             | `[ placeholder... ]`                                 |
| dropdown               | `[ Value  v ]`                                       |
| radio                  | `(*) Chosen   ( ) Other`                             |
| checkbox               | `[*] Checked  [ ] Not`                               |
| switch                 | `[ o]` on, `[o ]` off (say so in the notes)          |
| copy too long to fit   | cut it with `...` inside the box                     |

### Do

- Close every row of a box in the **same column**, the inner separators
  included.
- Say what is **new** in the notes below, or draw `BEFORE` and `AFTER`.
- Check the drawing before you show it (see **Checks**), and paste the checked
  text, not a retyped copy.

### Don't

- **Any character outside printable ASCII**: no box-drawing, radio or checkbox
  glyphs, arrows, ticks, `…` or emoji.
- **Labels beside the box.** Put every note below the drawing as a plain bullet,
  so the reader can tell which parts are UI.
- **Notes inside the box.** A box shows what the user sees, and nothing else.
- **Count widths by eye.** It drifts every time.

```
Don't                                Do

| Volume             |               | Volume             |
| (*) Effects        |               | (*) Effects        |
| ------------  |  new               |  ----------------  |
| Shake         [ o] |               | Shake         [ o] |

                                     - New: the separator between sections.
```

### Checks

Write the drawings to a scratch file and run both checks before pasting them:

- `awk '{ printf "%3d %s\n", length($0), $0 }' wireframe.txt`: every row of one
  box must print the same number.
- `grep -nP '[^\x20-\x7e]' wireframe.txt`: must print nothing.

## Sequence diagrams for data flows

When the work moves data between several modules (components, stores, workers,
storage, the network), draw the sequence as well, and **name the data types**.

1. First, list each piece of data as a table: where it lives, its shape, and
   what it is handed to.
2. Then one diagram per path: participants across the top, arrows down the page,
   the payload written on each arrow. Draw the failure path as well as the
   success path.

```
Player     Sidebar        engine          snapshot store
  |           |               |                 |
  |- presses Pause ---------->|                 |
  |           |               |- paused=true --->
  |           <- snapshot ----------------------|
  |           |               |                 |
```

## Keep it light

A wireframe is a question, not a spec. Keep the prose around it short, end with
one question ("Build it?" plus the one or two decisions it exposes), and ask
that question with AskUserQuestion. If the answer is a change, redraw only the
part that changed.
