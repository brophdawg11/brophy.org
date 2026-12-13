# 01. Move the current site to `old/` and delete the Fly deploy workflow

## Context

`static` is `main` plus the planning docs. The first implementation commit archives the React Router app so the Remix 3 app can live at the repo root, and removes the workflow that would deploy to Fly when `static` merges to `main`.

See PLAN.md, "Current site" and "Switchover".

## Scope

- `git mv` the current site into `old/`. That is `app/`, `posts/`, `public/`, `package.json`, `package-lock.json`, `Dockerfile`, `fly.toml`, `vite.config.ts`, `tsconfig.json`, `README.md`, `.github/`, `.husky/`, and the dotfiles (`.dockerignore`, `.eslintignore`, `.eslintrc.cjs`, `.gitignore`, `.lintstagedrc`, `.npmrc`, `.prettierignore`, `.prettierrc.json`).
- Leave `PLAN.md` and `docs/` at the repo root. Do not move them.
- Delete the Fly workflow. After the move it would be `old/.github/workflows/fly-deploy.yml`. Delete that file. Do not leave a copy anywhere in the tree. GitHub only runs workflows in `/.github/workflows`, but the file should not be sitting in `old/` to be restored later.
- Keep `old/Dockerfile`, `old/fly.toml`, and the rest of the app. They are the side-by-side reference.
- The root `.gitignore` moves with the old site. Add a root `.gitignore` that ignores `node_modules/` and `.env` so the working tree stays usable until issue 02 replaces it. Do not start the new app in this PR.

## Out of scope

- Scaffolding Remix, editing posts, or changing Fly, DNS, or GitHub Pages settings.
- Deleting `fly.toml` or the Dockerfile from `old/`.
- Rewriting git history.

## Dependencies

None. Branch from current `static` after the planning PR has merged.

## Acceptance criteria

- `git log --follow` on a file such as `old/app/root.tsx` still shows the pre-move history.
- Root entries are `old/`, `PLAN.md`, `docs/`, and the small root `.gitignore`. Nothing else from the old site remains at the root.
- `git grep -n fly-deploy` finds no workflow file.
- `old/posts/` still has all 17 markdown files. `old/fly.toml` still names app `brophy-org`.
- `pnpm check` does not exist yet. Do not add a root `package.json` to fake it.
- No screenshots. No UI change.
- This PR targets `static`.

## Manual steps

None. The live Fly app keeps running from the last `main` deploy. `main` is unchanged.
