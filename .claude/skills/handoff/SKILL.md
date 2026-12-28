---
name: handoff
description: >-
    How work moves from Claude.ai to Claude Code on a branch. On Claude.ai,
    where the feature is talked through and drawn in Claude design: cut the
    branch off develop, commit the feature doc, boards, Todo items and a
    HANDOFF.md plan, push, and give the user a kickoff prompt. In Claude Code:
    fetch, check out that branch, read HANDOFF.md and carry on from it to a PR.
    Load when the user says to hand a feature over, kick off a branch, or "start
    this in Claude Code", when a kickoff prompt is pasted, or when a checked-out
    branch has a HANDOFF.md.
---

# Handoff

Features are talked through and designed on **Claude.ai**, with the project's
context and Claude design to hand. They are built, run and tested in **Claude
Code** on the user's machine. A branch carries the work across: Claude.ai
prepares it, Claude Code picks it up. Nothing is passed by copy and paste but
the kickoff prompt, which only says where to look.

Reload this skill at each step. If `project.md` sits beside this file, read it
too.

## HANDOFF.md

The plan travels as `HANDOFF.md` at the root of the branch. It holds what the
branch's commits can't: what to build, in what order, and what's left open. What
the feature does and why lives in its feature doc, and how it looks lives in the
boards. HANDOFF.md points to them rather than repeating them. Its deletion is
the branch's final commit, made just before the PR is raised, so it never
reaches `develop`.

```markdown
# Handoff: <what this branch builds, as a PR title>

Branch `<prefix>/<description>`, cut from `develop` at `<short sha>`.

## Read first

- `docs/features/<feature>.md`: what it does and why
- `docs/design/reference/<board>.html`: boards it must match
- Skills: `storybook`, `ui-components`, …

## Done here

- What the Claude.ai commits added or changed, one line each

## Plan

1. Each step of the build, in order, shared groundwork first
2. …
3. Remove finished Todo items, then, as the final commit, delete HANDOFF.md and
   open the PR

## Out of scope

- What could read as part of this but isn't

## Open questions

- Anything not settled, and who decides it (or "None")
```

The plan takes the shape `todo` gives a plan (files touched, tests and stories
added, the docs it updates). Its first step, the branch, is already done.

## On Claude.ai: prepare the branch

1. **Agree it first.** Talk the feature through until the plan is clear and any
   visible change is drawn and approved, as a Claude design board or an ASCII
   wireframe (`ascii-wireframes`). Then ask whether to hand it over. Planning
   here has no plan mode. Show the plan in the conversation and get a yes.
2. **Attach the repo** with push access and clone it. Fetch `develop` and cut
   the branch off it, named under `branch-and-commit`'s rules. If the user's
   repo has no `develop`, stop and ask.
3. **Commit what the build needs and nothing it should write itself:**
    - the feature doc, new or updated (`feature-docs`)
    - the approved boards in `docs/design/reference/`, their `manifest.json`
      entries and README rows, and the fonts and images they load
      (`design-reference`). If a board has no `.png`, add a Plan step to run
      `npm run compare -- --render-references <name>`
    - the README Todo items the branch closes or adds (`todo`)
    - any `CLAUDE.md` or skill change the feature brings
    - `HANDOFF.md`

    Leave app code to Claude Code, which can run what it writes. Commit in one
    or a few commits under `branch-and-commit`'s message rules. The user's ask
    to hand over is the ask to commit, so commit without asking again.

4. **Format what you can.** Run `npm ci` and `npx prettier --write` on the files
   you changed. If that can't run here, add a Plan step to run `npm run format`
   first.
5. **Push the branch**, with no PR yet: Claude Code opens it once the build
   passes.
6. **Give the kickoff prompt**: one fenced block, filled in, ready to paste.

```text
Pick up the handoff on branch <prefix>/<description> in <owner>/<repo>.
Load the handoff skill and follow its Claude Code steps: fetch, check out the
branch, read HANDOFF.md, then work through its plan.
```

### Changing course

If the user comes back to Claude.ai with a change before the build is done,
commit to the same branch: update the feature doc, the boards and HANDOFF.md,
push, and say so. Claude Code then pulls before going on. A new feature gets its
own branch, never stacked on this one.

## In Claude Code: pick it up

1. **Check the tree.** Run `git status`. Uncommitted work or another session in
   the repo means stop and ask before switching, as `branch-and-commit` says.
2. **Fetch and check out** the branch named in the prompt:

    ```
    git fetch --all --prune
    git switch <prefix>/<description>
    git pull --ff-only
    ```

    If the branch already exists locally from an earlier session, pull it rather
    than recreating it. If `package-lock.json` changed since the last install,
    run `npm install`.

3. **Read HANDOFF.md**, everything under Read first, and the skills it names.
   Then check its claims against the code, as `todo` checks a Todo item. If one
   doesn't hold, or an open question blocks a step, stop and ask. Don't plan
   around it.
4. **Name the session** with one pasteable `/rename <what it builds>` line, as
   `todo` does.
5. **Build to the plan.** It was approved on Claude.ai, so don't ask for
   approval again. Draw a wireframe only for a visible change no board or
   approved wireframe covers. The Workflow in `CLAUDE.md` holds: boards match at
   0 pixels and the checks run clean before each commit.
6. **Hand back.** Fold any decision made while building into the feature doc,
   not HANDOFF.md. Remove the Todo items the branch finished, and commit the
   work under `branch-and-commit`.
7. **Remove HANDOFF.md in a final commit**, on its own, once nothing else is
   left to commit:

    ```
    git rm HANDOFF.md
    git commit -m "Remove the handoff plan"
    ```

    The message follows `branch-and-commit`, trailer included. Push, then offer
    the PR into `develop`, its body drawn from the plan
    (`git show HEAD~1:HANDOFF.md`) and what was built. A PR is never raised
    while HANDOFF.md is still on the branch. Changes asked for in review after
    that are ordinary commits on top; nothing is rewritten.
