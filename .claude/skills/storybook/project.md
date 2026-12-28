# Storybook: YouDemo

Every real run of YouDemo needs a screen-share grant, a live camera and a real
recording, so a state reached by clicking through is slow to check. Every screen
is a story instead.

- **`+page.svelte` owns every piece of state** (`app-shell`): `micMuted`,
  `camEnabled`, `blurOn`, `blurIntensity`, `bubblePosition`, the streams and the
  takes come down as `$bindable` props; intent goes up as `onchoose`,
  `oncancel`, `onstop`, `onrecord`, `onchangeshare`, `onedit`, `ondiscard`,
  `onexport`, `onback`. The countdown tick, the REC timer, joining and export
  all run in `+page.svelte` or `Editor.svelte`, so a screen renders any moment
  from props. `BrowserCheck` takes `hasScreenCapture` and the rest as props.
- **Pure modules**: `editorMath.ts`, `bubbleGeometry.ts`, `remuxPlan.ts`,
  `share.ts`, `titles.ts` and `utils.ts`, each with a node suite in
  `src/tests/`. The Editor's display values come from `editorMath.ts`, so they
  are tested there rather than by the screen stories.
- **Stories are visual stories only**, in `src/stories/Visual/`:
  `Components.stories.svelte` (`Visual/Components`, each board's 960-wide sheet
  inside `Sheet.svelte`) and `Screens.stories.svelte` (`Visual/Screens`, each
  inside `ScreenFrame.svelte`, the `AppShell` at the board's size). Fixtures are
  in `src/stories/Visual/fixtures.ts` and use the boards' data.
- **Sections** are `header`, `breadcrumb`, `stage`, `dock`, `timeline`,
  `footer` and `dialog`; the components put `data-section` on themselves.
- **Floating parts render in place**: tooltips, menus and dialogs use bits'
  `ContentStatic` (or a disabled portal) with the class lists in
  `src/lib/components/styles.ts`, so a story can show one open.
- **The Vitest projects** in `vite.config.ts` pick up
  `src/**/*.{test,spec}.ts` (`server`) and `src/**/*.svelte.{test,spec}.ts`
  (`client`): both suffixes work, and the suites here use `.spec.ts`. The
  Editor's browser test is `src/tests/components/Editor/Editor.svelte.spec.ts`.
- `.storybook/preview.ts` imports `src/routes/layout.css`; the app is light
  only, so there is one storybook run.

## Overrides

- **Accessibility is not enforcing yet**: `a11y.test` is `'todo'` in
  `.storybook/preview.ts`, not `'error'`: set to `'error'`, 12 stories fail
  their axe check (Card, Progress, Timeline, Countdown and every Editor screen).
  The README Todo item "Make the stories' accessibility checks enforcing" fixes
  them and turns it on; until then a violation shows in the Storybook UI but
  doesn't fail `npm test`.
