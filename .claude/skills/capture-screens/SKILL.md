---
name: capture-screens
description: >-
    How YouDemo's capture screens are built: Setup, Countdown, Recording and
    Review in src/lib/components/Recorder/, the dock (DockBand, CaptureDock and
    the Mic, Cam and Blur controls) and the movable webcam bubble with its eight
    spots, slots and framing check. Load when changing anything on the setup,
    countdown, recording or review screens, the dock, a dock control, or the
    bubble's preview.
---

# Capture screens

What each screen and control does is in `docs/features/recording.md`; the copy
and layout are in `docs/design/specs/journey.md` sections 3 to 6, and the
boards in `docs/design/reference/screens/`. Every part here is **pure**:
streams, takes, ticks and every callback come from `+page.svelte`
(`app-shell`). Each screen is a sand `stage` band over the `DockBand`.

## Setup

- The left column is 460 wide: the welcome when `firstVisit`, otherwise the
  returning heading. **Choose what to share** calls `onchoose`; the picker and
  countdown follow in `+page.svelte`. `pickError` shows under it.
- The right is the dashed preview with `SharePlaceholder` and a live
  `WebcamBubble` at 224px with an 18px inset and the "Drag to move" pill. It is
  big to check framing, not to scale: the recording is unchanged.

## Countdown

The 200px ring is an SVG: a `rule` track and a tangerine arc (r 86, 10 wide,
round caps) inside a 1.5px ink circle at r 93, the numeral over it. The arc
runs `animate-drain` from `--from` to `--to`, a third a second, keyed on
`count`. `count` is a prop.

## Recording

The REC pill (`Pill variant="rec"`, `formatElapsed(elapsed)` from `titles.ts`),
the live composited preview (`previewStream`) in an 820x461 ink frame, shaped
to the video once its size is known, and **Stop recording** (danger, large).

## Review

- The left column is 620 wide: the next take's share live, or the placeholder
  once it has ended, with the bubble on it (`slots="always"`,
  `enlargedSize={160}`), the share row and the drag hint.
- The right is 380 wide: the takes in a `ListCard` with **Record take N**
  pinned at its foot, **Discard recording** (a `ConfirmDialog`), an ink rule,
  then **Edit and export**.

## The dock

`DockBand` is the band: a rule above, the dock centred, and the locked note
when `locked`. `CaptureDock` is the card of three `DockControl` split buttons
(`ui-components`), each a toggle and a menu.

| Control | States: word, icon, tone                                                    |
| ------- | --------------------------------------------------------------------------- |
| Mic     | Mic `Mic01Icon`, plain; Muted `MicOff01Icon`, off                            |
| Camera  | Camera `Video01Icon`, plain; Camera off `VideoOffIcon`, off                  |
| Blur    | Blur off `UserIcon`, plain; Blur on `BlurIcon`, on; the menu sets intensity  |

- Mic and Camera enumerate their devices in `onMount`, and read and write the
  chosen id through `deviceStore` (`persistence`); the tooltip names the
  device.
- Blur takes `disabled={locked || !camEnabled}` from `CaptureDock`: disabled
  reads as any disabled button over its usual tint, and `blurOn` and the
  intensity are left alone. Board: `capture-dock`, its camera-off rows.
- Each toggle's `aria-label` names its action ("Mute microphone"); the E2E
  specs find the controls by it, so a change to a message breaks them
  (`e2e-tests`).

## The webcam bubble

`WebcamBubble` positions and drags; `WebcamBubbleFace` draws the circle (2px
ink outline, `shadow-bubble`), the video, the blur spinner and the pill.

- **Eight spots** from `previewSpot` and `previewSpotStyle` in
  `bubbleGeometry.ts`: edges sit `inset` from the frame's inner box, centres on
  its outer box. Each spot anchors to its own edge (CSS `right` or `bottom` on
  those sides) or centres with a `translate`, so a size change grows the bubble
  towards the middle.
- **The dashed slots** are `SLOT_SHRINK` (8px) smaller than the bubble and
  `SLOT_INSET` (2px) further in. Shown always on Review, while dragging on
  Setup.
- **Size and inset** follow the frame (`previewBubble`: the recorded bubble's
  `BUBBLE_FRAC` and `PAD_FRAC`, 8px larger) unless given, as Setup gives them.
- **Drag** uses pointer capture and snaps to the nearest spot on release,
  setting `bubblePosition` for the next take; a press without a move leaves it
  put. It is focusable, and the arrow keys step it one spot (`nextSpot`).
- **The framing check**: hover or focus grows it to `enlargedSize`, hides the
  slots and shows the pill; a drag shrinks it back. `enlarged` forces it on for
  stories.
- With no stream (in stories) the face is a masked placeholder; `loading` dims
  it under a spinner while blur starts.
