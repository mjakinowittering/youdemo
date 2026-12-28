---
name: lore-sync
description: >-
    How a project takes in lore's shared guidance and tooling with lore pull,
    and offers its improvements back with lore push: reading the pull report,
    resolving conflicts, sorting shared edits from project-only ones, and
    grouping a push into one topic with its title and body. Load when running
    lore pull, lore status or lore push, when a pull reports a conflict or a
    replaced file, when an edit to a file or block lore manages would suit every
    project, or when the user says "pull lore", "sync with lore" or "push this
    back to lore".
---

# Lore sync

lore brings this project its shared files and the marked blocks in `CLAUDE.md`.
`lore pull` takes in what changed in lore, and `lore push` offers an edit made
here back to every project. **Only what every project would want goes back**: a
fact true only here goes in a skill's `project.md`, or outside the lore blocks,
never into a push.

## Pulling

Start with `lore status`. Its first line says how many commits lore is ahead,
and the rest lists what changed here, in lore, or both. Then run `lore pull`, as
a change of its own, so its diff shows only lore's changes; branching and
committing follow `branch-and-commit`.

The first session of the day may open with "lore has changes: run `lore pull`":
lore's `main` has moved on since the commit in `.lore.json`. It is a reminder,
not a reason to pull in the middle of other work. Pull when the user asks, as
its own change. `"startupCheck": false` in `.lore.json` turns the check off.

The pull prints one line per file or block. What each needs:

| It says                              | What to do                                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `added`, `updated`, `merged`         | Nothing: lore's change is in, local edits kept                                                              |
| `kept local edit`                    | Nothing now; if every project would want the edit, push it                                                  |
| `replaced (see git diff)`            | lore's copy won over a file the project already had: read the diff and win back what was this project's own |
| `CONFLICT (n)`                       | Resolve the `n` conflict markers, then run the formatter; `push` refuses while any are left                 |
| `kept removed`                       | The project deleted it and lore still has it: the project's call                                            |
| `left (gone from lore, edited here)` | lore dropped it, but it was edited here, so it is now the project's own file                                |
| `moved <old> -> <new>`               | A renamed skill took its `project.md` along: change its heading to the new skill's title (`writing-skills`) |

`package.json: added …` lists scripts or packages lore needs: run `npm install`.

## Pushing

**Sort first.** `lore status` lists every change here (`changed here`). For
each, ask whether every project would want it. Move what is only true here
before pushing: into the skill's `project.md`, or out from between a block's
markers into the project's own part of `CLAUDE.md` (`writing-skills`). Lore
reviews every sync PR for this, and asks for a project's own names, paths and
priorities to move out of it.

**One push is one topic.** A topic is one improvement, and often spans several
changes: a hook and `.claude/settings.json`, or a script and the skill that
explains it. Name its changes, as `lore status` or `--dry-run` lists them, and
check the dry run before pushing:

```sh
lore push --dry-run \
    --title "Skip generated files in the format hook" \
    --body "The hook formatted files a generator writes, so each regeneration left a diff in every one of them." \
    format.mjs .claude/settings.json
```

```
From starfall, to lore, one PR: Skip generated files in the format hook
  format.mjs               .claude/hooks/format.mjs
  settings.json            .claude/settings.json
```

- **The title** is the PR's subject: imperative, sentence case, under 72
  characters, saying what changed for every project (`house-style`).
- **The body** says why, as a reader in another project would need it. Leave out
  this project's names: the PR already says which project it came from.
- **Name the topic's changes**: with none named, every change here goes into one
  PR, whatever it is about. A second topic is a second push.

Drop `--dry-run` to push. Each change is merged three ways onto lore's
`develop`, and the PR opens there. What comes back:

- **A PR link**: done. The project keeps its edit; once lore releases it, the
  next `lore pull` finds lore matching and reports nothing for it.
- **`already waiting in <url>`**: the same topic is in an open PR. Nothing to
  do.
- **`changed on lore's develop too, and the two conflict`**: the whole topic is
  held back. Wait for lore's next release, `lore pull`, resolve, and push again.
- **`Not changed here`**: a name didn't match; the message lists what did.
