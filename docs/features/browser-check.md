# Browser check

The first thing YouDemo does: it checks the browser can record before showing
anything else, and says in words what is missing.

## Behaviour

Four capabilities are probed:

| Check               | API               | When missing |
| ------------------- | ----------------- | ------------ |
| Screen capture      | `getDisplayMedia` | blocking     |
| Recording           | `MediaRecorder`   | blocking     |
| Camera              | `getUserMedia`    | limited      |
| System audio mixing | `AudioContext`    | limited      |

- **All pass**: straight on to Setup, or to the Editor if crash recovery finds
  takes (`crash-recovery.md`).
- **Blocking**, in practice a phone or tablet: "YouDemo needs a computer", with
  **Send the link to my computer** (Web Share, hidden where `navigator.share` is
  missing) and the link to copy. Nothing further is reachable.
- **Limited**: each capability listed as Available or Not available, camera and
  audio marked Optional, and **Continue without them**.

## Rules

- **Every probe is a prop** of `BrowserCheck`, so each outcome is a story.
- The link sent or copied is the page's own URL: nothing is uploaded, and the
  screen says so.

## Lives in

- `src/lib/components/BrowserCheck.svelte`, `StatusList.svelte`
- `src/lib/share.ts`: sending and copying the link
- Skill: `app-shell`. Boards: `screens/phone-not-supported`,
  `screens/limited-support`, `components/status-list`.
