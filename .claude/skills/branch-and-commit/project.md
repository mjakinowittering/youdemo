# Branch and commit: YouDemo

- **Checks before committing**: `npm run format`, `npm run lint` (Prettier and
  ESLint), `npm run check`, `npm test`, and `npm run compare` for a visible
  change. Run `npm run test:e2e` too when recording, joining or export changed:
  `e2e.yml` runs it on the PR, but it takes minutes.
- **Deploy target**: GitHub Pages, from `main` through `deploy.yml`
  (`deployment`).
