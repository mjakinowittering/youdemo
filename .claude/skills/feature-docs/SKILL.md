---
name: feature-docs
description: >-
    How each feature is explained in its own Markdown file in docs/features/, so
    CLAUDE.md stays short. A feature doc holds what the feature does and why:
    its behaviour, states, rules and decisions. Load when adding a feature,
    changing how one behaves, deciding where a rule belongs, or when CLAUDE.md
    has grown a rule that only matters inside one feature.
---

# Feature docs

`docs/features/<feature>.md` explains one feature: **what it does and why**.
`docs/features/README.md` is the index. Read a feature's doc before changing
that feature, and update it in the same PR as the change.

## What goes where

Where each kind of knowledge lives is mapped once, in `CLAUDE.md`'s "Where
things are written down". The line this skill draws is between `CLAUDE.md` and a
feature doc.

The test for a rule in `CLAUDE.md`: would breaking it hurt work far from this
feature? If not, it belongs in the feature's doc. Move it there, and leave
nothing behind in `CLAUDE.md` but the index pointing to the doc.

A feature doc says **what**, not **how**: no code beyond a type or a short
signature, no file-by-file walkthrough. If a doc needs a worked example to be
followed, that example belongs in a skill.

## A feature doc

Name the file for the feature as a user would: `torpedo-lock.md`,
`read-aloud.md`, `export.md`. Keep it under about 150 lines; a feature that
needs more is probably two.

```markdown
# Torpedo lock

One or two sentences: what it is and who it is for.

## Behaviour

What the user does and what happens, in plain sentences. Name the states it
moves through, and how each is reached and left. A small ASCII state diagram if
there are more than three.

## Rules

The invariants this feature must keep, each with its reason. These are the rules
that used to crowd CLAUDE.md.

## Decisions

- **2026-11-21: Lock needs a steady 1.5 seconds in the arc.** Why, and what was
  rejected. Newest last. A decision reversed is rewritten, not stacked.

## Lives in

The main files and modules, one line each, and the skill to load for building
it. Boards in `docs/design/reference/` that draw it.
```

Leave out a section that would be empty.

## The index

`docs/features/README.md` holds one table: each feature, a one-line summary, and
its doc. Add the row in the same commit as the doc. The README `## Todo` themes
use the same feature names, so a Todo item, its feature doc and its board are
easy to line up.
