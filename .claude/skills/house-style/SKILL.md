---
name: house-style
description: >-
    How every piece of prose in a project reads: British English, no em dashes,
    never an invented figure, plain words and sentence case, with a worked
    example. Load before writing or editing copy, UI labels, docs, a README,
    CLAUDE.md or a skill, a feature doc, a code comment, or a commit or PR
    message, and when reviewing any of them for tone or spelling.
---

# House style

All prose in a project reads the same way, whoever writes it and wherever it
lands: copy and labels, docs and guidance, comments, commits and PRs. The rule
that matters most is **never invent a figure**: a wrong word can be edited, but
an invented number reads as fact.

If `project.md` sits beside this file, read it too: it holds this project's
voice, tense and length for its own kinds of content, and any rule it overrides.

## The rules

- **British English**: organisation, prioritise, behaviour, colour, licence (the
  noun), catalogue. Code identifiers follow their API (`color`, `initialize`),
  and the prose around them doesn't.
- **No em dashes.** Use a comma, a colon, brackets or a new sentence instead.
  The en dash in a range (`Aug 2019 – Present`, `pages 4–7`) is correct and
  stays.
- **Never invent a figure, quote, outcome or detail.** Every number, date, name
  and result comes from something the user gave or the code shows. If one is
  missing, ask, or leave a visible gap (`<n> pilots`) rather than a plausible
  guess.
- **Plain words**: the short word over the long one (use, not utilise; help, not
  facilitate), and the everyday word over jargon. One idea per sentence, active
  voice, and say what a thing does rather than how good it is.
- **Sentence case** for headings, titles, buttons, labels and commit subjects:
  capitalise the first word and proper names only. Commit subjects follow
  `branch-and-commit`; UI messages follow `i18n-messages` where a project has
  it.

## A worked example

Before:

```markdown
## Docking Bay Overview

The Docking Bay leverages a cutting-edge queue — it's optimized to reduce wait
times by 40%.
```

After:

```markdown
## Docking bay

Ships wait in one queue for the next free bay, so none is kept waiting while
another bay stands empty.
```

- The heading is in sentence case, and the bare "Overview" is gone.
- "optimized" becomes British, and "leverages" and "cutting-edge" give way to
  what the queue does.
- The em dash is gone, and so is the 40%: nothing measured it.
