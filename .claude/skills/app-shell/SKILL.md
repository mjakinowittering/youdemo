---
name: app-shell
description: >-
    How YouDemo's shell is wired: +page.svelte as the owner of every piece of
    state, its transitions, the share and camera lifecycles, the ticks, the full
    reset, the joined editorBlob and the cut history, the global error boundary
    and ErrorScreen, document titles through titles.ts, AppShell and AppHeader,
    and the browser check. Load when changing app state, wiring a screen into
    +page.svelte, adding a transition, touching the layout or header, or working
    on titles, error handling or the first visit.
---

# App shell

`src/routes/+page.svelte` **owns every piece of app state**, and every screen
renders from its props (`storybook` says why). What each screen does is in
`docs/features/` (`recording.md`, `editor.md`, `browser-check.md`); this skill
is how it is wired.

## Routes and shell

| File                          | Role                                                         |
| ----------------------------- | ------------------------------------------------------------ |
| `src/routes/+layout.ts`       | `ssr = false`, `prerender = true` (`deployment`)              |
| `src/routes/+layout.svelte`   | `Tooltip.Provider` around `AppShell class="h-screen"`         |
| `src/routes/+page.svelte`     | the state machine, every stream and blob, every transition   |
| `src/routes/+error.svelte`    | SvelteKit's error page, not the in-app `ErrorScreen`         |
| `components/AppShell.svelte`  | a positioned column: `AppHeader` over `<main>`; dialogs cover it |
| `components/AppHeader.svelte` | the band with the app icon (decoration) and the wordmark     |

Screens draw their own bands (`stage`, `dock`, `breadcrumb`, `timeline`,
`footer`) inside `<main>`. The visual stories' `ScreenFrame` uses the same
`AppShell`, so they lay out alike.

## Transitions

The diagram is in `CLAUDE.md`'s Data model. In full:

| From        | Trigger                             | To                                                |
| ----------- | ----------------------------------- | ------------------------------------------------- |
| `check`     | pass, or Continue on limited        | `setup`, or `editor` if OPFS takes are recovered  |
| `check`     | blocking failure                    | stays: the phone screen                           |
| `setup`     | Choose what to share                | the picker, then `countdown`                      |
| `countdown` | 3, 2, 1, 0                          | `recording`                                       |
| `countdown` | Cancel, or the share ends           | `setup`, or `review` if takes exist               |
| `recording` | Stop, or the share ends             | the take kept and saved, then `review`            |
| `review`    | Record take N                       | `countdown` (the picker first if the share ended) |
| `review`    | Change or Choose                    | the picker, staying on `review`                   |
| `review`    | Edit and export                     | `editor`                                          |
| `review`    | Discard, confirmed                  | full reset, then `setup`                          |
| `editor`    | Back to review                      | `review`, cuts kept                               |
| `editor`    | Discard or New recording, confirmed | full reset, then `setup`                          |
| any         | unhandled error                     | `ErrorScreen`                                     |

## The Editor's state

The Editor mounts at once; `+page.svelte` runs its async work and passes the
phase and progress down, so a story can render any phase.

- **`editorBlob`**: several takes are joined once (`stitchSegments`) and cached
  until the takes change. Only `stopRecording()` and `resetToSetup()`
  invalidate it.
- **Exporting**: `renderEditedVideo(editorBlob, cuts)`, then `downloadBlob`
  with the name fixed when the Export dialog opened (`video-export`).
  `exported` keeps the file name and the history's `edits` at that moment; the
  Exported notice and its title show while `exportedFileShown()` matches, so
  until it is dismissed, the cuts change or a new take is recorded.
- **Failed**: `exportError` feeds the export-failed card.
- **The cuts** are a `CutHistory` (`editor-timeline`), held here and bound
  down, so they survive Back to review and any remount.

## Shares, the camera and blur

- **The share** (`screenStream`, `shareLabel`) is kept across takes.
  `chooseShare()` is the one place the picker opens; a share picked for the
  take counting down is stopped again by Cancel. It is stopped on reset and on
  entering the Editor.
- **The camera** is opened by an `$effect` on `cameraWanted` and the selected
  device, live from Setup to Review and released for the Editor.
- **Blur** follows the camera stream through its own effect
  (`background-blur`).

## Ticks

The countdown and recording timers tick here (`countdownValue`,
`recordingElapsed`), not in the screens, so a screen renders a moment from
props and the title follows it.

## Full reset (`resetToSetup`)

What it clears and keeps is in `docs/features/recording.md`. In code: it stops
the share and the preview stream, empties `takes`, drops `editorBlob` and
revokes its URL, resets the cut history, the export state, the counters and the
discard dialog, and calls `crashStore.clear()`. The persisted settings are
untouched (`persistence`).

## First visit

Until `ydWelcomed` is set, Setup gets `firstVisit`; it is set when the first
take starts.

## Errors

`window.onerror` and `onunhandledrejection` call `showError(error)`, which also
asks the crash store whether takes are saved. `hasError` pre-empts every
screen. `ErrorScreen` shows `errorReason(error)` from `errors.ts`, "Your
recording is safe" when takes are saved, Reload YouDemo, Copy error, and
`errorDetails(error)` under Technical details. Export failures never come here:
they show in the Editor.

## Document titles

**No component sets `document.title`.** `titleFor(state, ctx)` in `titles.ts`
builds every title from `title_*` messages (`i18n-messages`), and
`+page.svelte` renders it in its one `<svelte:head>`. `src/tests/titles.spec.ts`
covers each state.

## Browser check

`BrowserCheck` takes each probe as a prop with a real default, so every outcome
is a story. All pass calls `onpass` at once. The link to send or copy goes
through `share.ts` (`src/tests/share.spec.ts`).
