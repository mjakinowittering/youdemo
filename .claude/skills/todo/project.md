# Todo: YouDemo

- **Themes** for the `####` headings are the feature names in
  `docs/features/README.md` (Browser check, Recording, Background blur, Editor,
  Export, Crash recovery), plus Design, Testing, Deployment and Fun for work no
  feature owns.
- **A bug and a feature in one area plan well together**: undoing deleted
  frames and a quick trim both live in the Editor's cut model
  (`editor-timeline`).
- **The tests a plan names**: a suite in `src/tests/` for any new pure logic
  (`editorMath.ts`, `utils.ts`, `titles.ts`, `remuxPlan.ts`), a visual story for
  any new or changed component with a board, `src/tests/crashStore.spec.ts`
  whenever OPFS recovery changes, and an E2E check (`e2e-tests`) whenever
  recording, joining or export changes.
