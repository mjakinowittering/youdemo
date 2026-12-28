# Paraglide messages: YouDemo

One locale, `en`, in `messages/en.json`. The Vite plugin in `vite.config.ts`
compiles it into `src/lib/paraglide/` (gitignored) with the `baseLocale`
strategy only: no locale in the URL, no cookie, and no `hooks.ts`. For a type
check on a fresh checkout:
`npx paraglide-js compile --project ./project.inlang --outdir ./src/lib/paraglide`.

## Prefixes

| Prefix                                                     | Where it shows                                           |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| `app`                                                      | the wordmark, and `APP_NAME` in `titles.ts`              |
| `title`                                                    | document titles, built only in `titles.ts`               |
| `check`, `status`                                          | the browser check and its capability rows                |
| `setup`, `share_placeholder`                               | Setup                                                    |
| `countdown`, `recording`                                   | Countdown and Recording                                  |
| `review`                                                   | Review                                                   |
| `dock`, `mic`, `cam`, `blur`, `bubble`                     | the capture dock, its controls and the webcam bubble     |
| `editor`, `toolbar`, `scrubber`, `strip`, `overview`, `player`, `zoom`, `progress` | the Editor and its parts         |
| `export_dialog`, `export_details`, `export_failed`, `export_error` | export: the dialog, its rows, the failed card and why |
| `discard`, `new_recording`                                 | the confirm dialogs shared by Review and the Editor      |
| `error`, `error_screen`, `error_page`, `technical_details`, `notice` | the error screen, `+error.svelte`, shared parts |

## Families

Beside the skill's suffixes, `_note` is a small muted line under a title or
beside a control ("Recording starts three seconds after you choose."). Match a
new one to its siblings as for any family.

## Not messages

- `src/app.html`'s title and its meta, Open Graph and Twitter tags: they are
  static HTML read by link previews, outside Svelte.
- `src/lib/components/ui/`: generated, so the breadcrumb's `More` and
  `breadcrumb` labels stay as shadcn wrote them (`ui-components`).
- Story fixtures in `src/stories/Visual/fixtures.ts`: they are the boards'
  data, not the app's copy.
