---
name: deployment
description: >-
    Building and shipping YouDemo to GitHub Pages: adapter-static, the
    BASE_PATH and base-path rule, prerendering, the build scripts, the deploy,
    CI, compare and E2E workflows, static assets, and the meta, Open Graph and
    Twitter tags in app.html. Load when changing the build, a workflow, asset
    paths or social preview tags, or debugging anything that works locally but
    404s on Pages.
---

# Deployment

A static site with no backend and no SSR, on GitHub Pages at
<https://mjakinowittering.github.io/youdemo/>.

## Configuration

`svelte.config.js`: `@sveltejs/adapter-static` with `fallback: '404.html'`,
`paths.base` from `process.env.BASE_PATH ?? ''`, and `compilerOptions.runes`
for everything outside `node_modules`. `src/routes/+layout.ts` sets
`ssr = false` and `prerender = true`; without `prerender` the root emits no
`index.html` and Pages serves a 404 for `/`.

## The base path rule

Pages serves the app from `/youdemo/`, not `/`. **Every runtime URL goes
through SvelteKit's `base`** from `$app/paths`; `+page.svelte` passes it into
`createBlurProcessor` for that reason (`background-blur`). A hard-coded
absolute path works locally and 404s in production: check that first for a
"works in dev" asset bug.

## Scripts

| Command              | Effect                                                                 |
| -------------------- | ---------------------------------------------------------------------- |
| `npm run build`      | into `build/`, then `postbuild`                                        |
| `npm run postbuild`  | `scripts/copy-mediapipe-wasm.ts`                                       |
| `npm run preview`    | serves `build/` as Pages does (`scripts/serve-build.ts`); set `BASE_PATH` to match the build |
| `npm run test:e2e`   | builds, serves under `/youdemo/` and runs Playwright (`e2e-tests`)     |

Node runs the `.ts` scripts directly.

## Static assets

`static/` is copied as it is to the build's root:

- `robots.txt`, which allows everything
- `youdemo.png`, the 2400x1260 social preview
- `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`,
  `icon-512.png`, from `docs/design/brand/`, which says where each goes; the SVG
  tab icon is `src/lib/assets/favicon.svg`
- `mediapipe/models/selfie_segmenter.tflite`, committed

The MediaPipe WASM isn't committed: `postbuild` copies it, and a dev-only Vite
middleware serves it (`background-blur`).

## Workflows

- **`deploy.yml`** (lore's pages layer): on push to `main` and by hand, builds
  with `BASE_PATH` from `configure-pages` and deploys `build/`. Concurrency
  group `pages`, never cancelled.
- **`ci.yml`** (lore's svelte layer): lint, check, test and build on every
  pull request.
- **`compare.yml`** (lore's web layer): `npm run compare` on every pull
  request (`design-reference`).
- **`e2e.yml`** (this project's): `npm run test:e2e` on every pull request,
  uploading the Playwright report on failure.

The three pull-request workflows never run on `push` as well: a branch with an open
PR would run twice on one commit, and the run cancelled by concurrency would
mark the head as failing. A change to `ci.yml`, `compare.yml` or `deploy.yml`
is a change to lore's file (`lore-sync`).

## Meta tags (`src/app.html`)

- `<html lang="en">`; light is the only theme.
- The head links `favicon.ico` and `apple-touch-icon` through
  `%sveltekit.assets%` (the SVG icon's link is in `+layout.svelte`), and carries
  `description`, `og:title`, `og:description`, `og:type`, `og:url`, `og:image`
  with its width, height and alt, and `twitter:card` (`summary_large_image`),
  `twitter:title`, `twitter:description` and `twitter:image`.
- The image URLs are **absolute**, as crawlers need, so they don't use `base`.
  If the site moves, update them all with `og:url`.
- The description is repeated in `description`, `og:description`,
  `twitter:description` and, near enough, Setup's first-visit lead
  (`setup_first_visit_description`): keep them in step.
- `<title>YouDemo</title>` is only the default before hydration;
  `+page.svelte` owns the live title (`app-shell`).
