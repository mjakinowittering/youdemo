---
name: persistence
description: >-
    Everything YouDemo stores in the browser: OPFS crash recovery through
    crashStore.ts, the deviceStore rune store, and the inventory of yd*
    localStorage keys with their naming rule. Load when adding or renaming a
    stored value, changing what survives a reset or a reload, working on crash
    recovery, or running /storage-audit.
---

# Persistence

There is no backend. Three mechanisms, all best-effort: each fails silently, so
a locked-down browser still runs the app. What crash recovery does for the user
is in `docs/features/crash-recovery.md`.

## Keys

The rule (the regex) is in `CLAUDE.md`, for `localStorage` and `sessionStorage`
alike. Valid: `ydWelcomed`, `ydBlurOn`. Invalid: `theme`, `youdemo_welcomed`,
`yd_theme`, `ydtheme`. `/storage-audit` audits and fixes violations.

| Key                | Written by              | Value                           |
| ------------------ | ----------------------- | ------------------------------- |
| `ydWelcomed`       | `+page.svelte`          | `'true'` once a take starts     |
| `ydMicMuted`       | `+page.svelte`          | `'true'` or `'false'`           |
| `ydCamEnabled`     | `+page.svelte`          | `'true'` or `'false'`           |
| `ydBlurOn`         | `+page.svelte`          | `'true'` or `'false'`           |
| `ydBlurIntensity`  | `+page.svelte`          | `'light'`, `'default'`, `'heavy'` |
| `ydWebcamDeviceId` | `deviceStore.svelte.ts` | a device id                     |
| `ydMicDeviceId`    | `deviceStore.svelte.ts` | a device id                     |

All of them survive a full reset: that is why they are stored (`app-shell`).
Every read and write is wrapped in a try/catch or a
`typeof localStorage === 'undefined'` guard, because `localStorage` throws in
some privacy modes. Follow the pattern.

## deviceStore

`src/lib/deviceStore.svelte.ts` holds **only the chosen device ids**,
`webcamDeviceId` and `micDeviceId` (`string | null`), as module-level `$state`
behind getters and setters, so an assignment persists. `MicControl` and
`CamControl` read and write it (`capture-screens`); `+page.svelte` reads it to
open streams.

**It doesn't hold `micMuted` or `camEnabled`.** Those, and `blurOn` and
`blurIntensity`, are `$state` in `+page.svelte`, persisted by an `$effect`:
that is where to add another setting.

## Crash recovery

`src/lib/crashStore.ts` keeps one OPFS file per take,
`crash-recording-<index>.webm`, with contiguous indices from 0.

```ts
saveSegment(index, blob); // write one take
loadSegments(); // read the contiguous files back, in order, as Blob[]
clear(); // remove every take file
```

- `loadSegments()` stops at the first missing **or empty** file; `clear()`
  walks until a removal fails.
- Every call is wrapped and returns a safe empty value. Never let a storage
  failure reach the user.

| Moment in `+page.svelte`                      | Call                                          |
| --------------------------------------------- | --------------------------------------------- |
| Stop (`stopRecording`), or the share ending mid-take | `saveSegment(takes.length - 1, take.blob)` |
| The browser check passes                      | `loadSegments()`; if any, open the Editor     |
| The error screen opens                        | `loadSegments()`, for "Your recording is safe" |
| Full reset (`resetToSetup`)                   | `clear()`                                     |

Recovered takes become `takes`, each timed with Mediabunny (`takeDuration`), and
the Editor joins them if there is more than one. `src/tests/crashStore.spec.ts`
covers the module.
