# 03. Add the agent gate, docs, and brophbot workflow

## Context

From this PR on, agents work against one gate, `pnpm check`, the same way the photos repo does. Photos is a UI-plus-Python monorepo. This is one static site. PLAN.md, "Agent tooling", is the adaptation. Follow it.

The standing Remix 3 rule in PLAN.md has to be in `AGENTS.md` verbatim enough that an agent cannot miss it.

## Scope

Add, at the repo root:

- `scripts/ensure-pnpm.mjs` and `scripts/install-lefthook.mjs`, matching the photos scripts. `preinstall` runs the pnpm check. `prepare` installs lefthook and skips when `core.hooksPath` is already set, without `--force`.
- Pin pnpm `10.33.4` via `packageManager` and `engines.pnpm`. Node stays `>=24.3.0`.
- `lefthook.yml`: pre-commit runs `pnpm check`.
- `.oxlintrc.json` and `.oxfmtrc.json` as in PLAN.md. No filesystem or engine import bans.
- `knip.jsonc` with entries for the server, the router, and tests. `old/` is not in `project`.
- `tsconfig.json` updated to the photos compiler flags (`strict`, `verbatimModuleSyntax`, `noUncheckedIndexedAccess`, `jsxImportSource` `remix/component`) while staying valid for the starter. Exclude `old/` and `build/`.
- Scripts: `lint` (oxlint type-aware, deny warnings, `format=agent`, then knip), `format`, `format:check`, `typecheck`, `test` (`remix test`), `build`, and `check`. Until issue 05, `build` is the photos-style load check: `tsc --noEmit` and import `app/router.ts` under `NODE_ENV=production` with `remix/node-tsx`. Issue 05 replaces `build` with the prerender.
- `.github/workflows/ci.yml`: push and pull_request, Node 24, pnpm, frozen lockfile, `pnpm check`. No uv, no Python.
- `.github/workflows/brophbot-mention.yml`: copy the photos workflow unchanged.
- `.github/pull_request_template.md`: photos template without the spec checkbox. Keep decision record, weed-to-rule, prove-it-works, screenshots, and new dependencies.
- `.cursor/config/bugbot.yaml`: copy unchanged.
- `.agents/skills/remix/SKILL.md`: copy from `remix-run/remix` `.agents/skills/remix/SKILL.md` on current main. Do not edit the skill body.
- `AGENTS.md` with the photos rules that still apply (dependencies, tests, PR proof, review replies, Bugbot) and the standing Remix 3 rule. Point at `decisions/` and the skill. State that `old/` is reference only and must not be imported. Drop `spec/`, phone screenshots, and Python.
- `decisions/README.md`, `decisions/0000-template.md`, and three accepted records:
  - `0001` Remix 3 static site, not React Router. `old/` is reference only.
  - `0002` the agent gate (oxlint, oxfmt, knip, tsc, `remix test`, lefthook, CI, Bugbot comments only, desktop screenshots). Adapted from photos 0020/0021. No Python, no coverage percentage, no mobile-first redesign.
  - `0003` keep the Remix skill, citing the photos 0040 result rather than re-running it. Path here is `.agents/skills/remix/SKILL.md`.

Dev dependencies this adds: `oxlint`, `oxlint-tsgolint`, `oxfmt`, `knip`, `lefthook`, `typescript`, `@types/node`. List them under `## New dependencies`. They are dev-only.

Ignore `**/*.md` in oxfmt, matching photos, so `PLAN.md` is not reformatted by the hook.

## Out of scope

- Pages, prerender, homepage content, or deleting the starter page.
- A `spec/` directory.
- Enabling the brophbot automation in Cursor's settings. That is Matt's step below.

## Dependencies

Issue 02 merged to `static`.

## Acceptance criteria

- `pnpm check` exits 0 on a clean tree, and CI is wired to that command.
- `old/` is not linted, typechecked, or scanned by knip. Prove it by pointing at the config, not by deleting `old/`.
- `AGENTS.md` contains the standing rule: idiomatic Remix 3, do not port React or route modules from `old/`, do not import `old/`.
- The skill file matches the upstream file at the commit named in the PR.
- Bugbot config, PR template, and the brophbot workflow are present.
- Decision records 0001–0003 exist and are listed in `decisions/README.md`.
- No screenshots. No new UI.
- This PR targets `static`.

## Manual steps

Matt: if the brophbot implementation automation is limited to the photos repo, include `brophdawg11/brophy.org`. The workflow in this PR only assigns `brophbot`. The automation that starts an agent on that assignment lives outside the repo.

No Pages setting in this issue.
