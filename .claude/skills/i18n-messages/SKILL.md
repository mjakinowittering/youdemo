---
name: i18n-messages
description: >-
    Authoring Paraglide message keys in messages/en.json with copy whose length
    and register match the existing sibling strings. Use whenever adding or
    editing a title, label, button text, alt text, error, page metadata or any
    other UI string, naming a message key, or tempted to type English straight
    into a component.
---

# Paraglide messages

Every UI string goes through Paraglide (the rule is in `CLAUDE.md`). Unless the
project ships more than one locale, the value is **not** translation: it is
keeping copy out of the markup, in one place, editable without touching
components. If `project.md` sits beside this file, read it: it holds this
project's prefix table, its compile command and anything that is content rather
than a message.

## Key naming

Keys are `snake_case`: `<domain>_<element>`. The domain is the screen, feature
or part that shows the string. **Reuse an existing domain**: grep for the prefix
before adding a key, and add a new prefix to the table in `project.md` when you
create one.

The **suffix** declares the string's family, and the family sets its length:
`_title`, `_label`, `_hint`, `_error`, `_alt`, `_description`, and verb-first
actions.

## The length rule

Before writing a value, find its siblings, the keys sharing its suffix, and
match their length and tone:

| family         | register                                     |
| -------------- | -------------------------------------------- |
| `_title`       | a short heading                              |
| `_label`       | one to three words                           |
| `_hint`        | a tooltip: a noun phrase or short verb       |
| `_placeholder` | a short prompt, may be a question            |
| action         | two to four words, verb first, sentence case |
| `_alt`         | what the image shows                         |
| `_error`       | calm and plain: what happened, what to do    |
| `_description` | one sentence, ends with a stop               |

Stay within roughly half again of the siblings' length. A label that runs to a
phrase breaks the layout the component was built around, and a tooltip that runs
to a sentence is wrong even if the English is fine. Where a key has an obvious
partner (a read error and a save error, an empty state and its "nothing you can
open" twin), write the pair from each other so they read as a set. Errors never
show the machine's words: "Couldn't save, check the folder is still there",
never "EIO: write failed".

## Parameters and plurals

Interpolate with `{name}`, matching the surrounding keys. A parameter carries a
value the code already has. It is **not** a way to build English in a component
and pass it through: pass the parts and let the key own the words. Counted words
use Paraglide's plural `match` on `=one` and `=*`; copy an existing plural key
rather than writing `"{n} item(s)"`.

## Workflow

1. Grep `messages/en.json` for the domain prefix and the suffix family.
2. Add the key beside its domain neighbours, matching the name pattern and
   length.
3. Use it as `m.<key>()`. In a list, store the function (`label: m.nav_scores`)
   and call it where it is rendered. Message functions return plain strings, so
   they work outside components too (a canvas `fillText`, a document title).
4. Recompile after adding keys. The Vite plugin does it in dev and build; for a
   type check on a fresh checkout use the command in `project.md`, usually
   `npx paraglide-js compile --project ./project.inlang --outdir ./src/lib/paraglide`.
5. **A key nothing references is deleted**, in the same commit as whatever
   stopped using it. Check with `grep -rn "m.<key>" src`.
