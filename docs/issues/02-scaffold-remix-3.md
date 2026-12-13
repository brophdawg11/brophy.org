# 02. Scaffold the Remix 3 app at the repo root

## Context

The new site starts from `pnpm dlx remix new`, at the repo root, not in a `my-app/` subdirectory. The starter is a temporary shell. The homepage replaces it in issue 04.

Remix 3 is the `remix` package from remix-run/remix. Do not install `react`, `react-dom`, `react-router`, or `@react-router/*`.

See PLAN.md, "Architecture" and "Standing rule".

## Scope

- Generate the current starter with pnpm. `remix new` writes a directory. The repo root is not empty (`old/`, `PLAN.md`, `docs/`), so generate into a temp directory and lift the files to the root.
- Package name `brophy.org`. Description can say it is Matt Brophy's site.
- Commit `pnpm-lock.yaml`. Do not commit `package-lock.json` or `yarn.lock`. If the generator emits one, delete it and install with pnpm.
- Keep the starter's conventions: `app/routes.ts`, `app/router.ts`, `app/actions/`, `server.ts`, `remix/node-tsx` dev script, `jsxImportSource` of `remix/component`.
- If the starter adds a database, sqlite file, or `remix db` scripts, remove them. This site has no database.
- Point `tsconfig` excludes, test excludes, and any starter lint excludes at `old/`. The old app must not be typechecked.
- Replace the starter README with a short one: Remix 3 static site, `pnpm dev` for local, `PLAN.md` is the plan, `old/` is the previous site. Do not document Fly.
- `engines.node` must be `>=24.3.0` if the starter allows an older Node. Remix 3.3 needs 24.3.
- Record the resolved `remix` version in the PR description.

## Out of scope

- The homepage, posts, resume, prerender, Pages, lefthook, oxlint, `AGENTS.md`, or the brophbot workflow. Issue 03 adds the gate.
- Porting anything from `old/`.
- Adding production dependencies beyond what the starter declares.

## Dependencies

Issue 01 merged to `static`.

## Acceptance criteria

- `pnpm install` and `pnpm dev` serve the starter page on localhost.
- `package.json` depends on `remix` and does not depend on React or React Router.
- `old/` is excluded from the TypeScript program. `pnpm exec tsc --noEmit` (or the starter's typecheck script) passes.
- Root still contains `PLAN.md`, `docs/`, and `old/`.
- `pnpm check` is not required yet. Say which starter scripts were run and what they printed.
- No screenshots required beyond whatever the PR uses to show the starter responded. A desktop shot of the starter is fine and not parity.
- This PR targets `static`.

## Manual steps

None.
