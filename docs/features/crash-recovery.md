# Crash recovery

Every take is saved in the browser as it ends, so a crashed tab or an accidental
reload loses nothing: YouDemo opens straight into the Editor with the whole
recording.

## Behaviour

- **Saving**: each take is written to the origin-private file system (OPFS) as
  Stop is pressed or the share ends mid-take, one file per take.
- **Recovering**: when the browser check passes and takes are on disk, Setup is
  skipped and the Editor opens with them, joining them if there is more than
  one.
- **The error screen** says "Your recording is safe" when takes are on disk, and
  Reload YouDemo brings them back.
- **Clearing**: only Discard and New recording (a full reset) clear the store.
  Export keeps it.

## Rules

- **A take on disk is never rewritten**, so a crash mid-write can only lose the
  take being written. Reading stops at the first missing or empty file, so a
  half-written last take is dropped rather than corrupting the rest.
- **Storage failing is silent**: with OPFS unavailable or over quota, there is
  no crash protection and the app works as normal. The user never sees a storage
  error.

## Decisions

- **One file per take, not one combined file.** Each Stop writes only the new
  take; the takes are joined once, as the Editor opens (`export.md`).

## Lives in

- `src/lib/crashStore.ts`, called from `src/routes/+page.svelte`
- Skill: `persistence`. Board: `screens/error`.
