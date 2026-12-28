---
name: lore-instructions
description: >-
    The instructions for a project's Claude.ai project, filled in with the
    project's GitHub repo: how Claude there clones the repo with git and gh,
    reads from develop, finds and reads the skills itself, leaves what lore
    manages to Claude Code and lore push, and hands features over on a branch.
    Load when the user asks for the Claude.ai project's instructions, sets up or
    refreshes a Claude.ai project for this repo, or says Claude.ai doesn't know
    the repo or lore.
---

# Lore instructions

A project's Claude.ai project is where its features are talked through and
drawn, but nothing there knows the repo, its skills or lore unless its
instructions say so. This skill prints those instructions, filled in, for the
user to paste. **The repo stays the source of truth**: the instructions send
Claude.ai to read it, and never copy what it says, so they hold true as the repo
changes.

## In Claude Code: print them

1. **Find the repo.** Take `<owner>/<repo>` from `git remote get-url origin`. If
   there is no `origin`, or it isn't on GitHub, stop and ask: Claude.ai reaches
   the repo through GitHub.
2. **Print the block below** as one fenced block, with `<owner>/<repo>` filled
   in and nothing else changed. **Check:** no `<` placeholder is left in it.
3. **Say where it goes**: in Claude.ai, the project's settings, under
   Instructions, replacing any earlier copy. Then add the repo to the project's
   GitHub connection with push access, which `handoff` needs to push a branch.

The text is the same for every project, so print it again whenever the user
asks, rather than editing a pasted copy. An improvement to it is a change to
this skill, offered back with `lore push` (`lore-sync`).

## The instructions

```text
This project's repo is <owner>/<repo> on GitHub. The repo is the source of
truth, not these chats or this project's files. Features are talked through
and drawn here, then built, run and tested in Claude Code.

Working with the repo:
- Clone it with git and work from develop, where finished work collects;
  main is production and only moves in a release. Pull before each new piece
  of work, as Claude Code may have pushed since.
- Use gh for what lives on GitHub rather than in the files: open pull
  requests (gh pr list --base develop), their reviews and checks, and issues.
- If you can't clone, pull or run gh, say so and stop. Never plan from memory
  of the repo or from files attached to this project.

Before planning anything, read CLAUDE.md, the Todo section at the end of
README.md, the feature docs in docs/features/ that the work touches, and any
boards in docs/design/.

Its skills and lore:
- Nothing lists skills here as Claude Code does. List .claude/skills/, read
  each SKILL.md's description, and read in full every one whose "Load when"
  matches the work, with the project.md beside it if there is one: it holds
  this project's specifics and overrides.
- CLAUDE.md's marked lore blocks and most of the skills come from lore
  (https://github.com/mjakinowittering/lore), shared by many projects;
  .lore.json lists the layers and files it manages. Its README explains a
  layer when this repo's own files don't.
- Never edit a lore block or a file lore manages here. A fact true only of
  this project goes in a skill's project.md, or in CLAUDE.md outside the
  blocks. An improvement every project would want becomes a step in the
  handoff plan, for Claude Code to offer back with lore push
  (.claude/skills/lore-sync/SKILL.md).

Handing over: when a feature is agreed, hand it to Claude Code as
.claude/skills/handoff/SKILL.md says: a branch off develop with the feature
doc, the boards, the Todo items and a HANDOFF.md plan, pushed, then a kickoff
prompt. Decisions go into the feature doc on that branch, not into notes kept
here.
```
