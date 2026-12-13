# 0007. Dev gates

## Status

Accepted.

## Superseded by

None.

## Context

Lefthook's pre-commit ran the full `pnpm check`, which is too slow for every commit while agents are editing. Agents also do not use git hooks when `core.hooksPath` is already set. CI was already the merge gate.

## Decision

Remove lefthook. Commit plain git hooks in `.githooks/`: `pre-commit` checks staged files with `oxfmt --check` and `oxlint` and does not auto-fix, and `pre-push` runs `pnpm check`. `prepare` sets `core.hooksPath` to `.githooks` only when it is unset. Cursor project hooks format a file after an agent edit and, when the agent stops, run `pnpm check` and send a follow-up if it fails. CI, job name `check`, remains the required merge gate. The status check name is `CI / check`.

## Alternatives

Keeping lefthook and only changing its command. That still adds a dependency and still does not run in a checkout whose hooks path is already set.

## Consequences

`lefthook`, `lefthook.yml`, and `scripts/install-lefthook.mjs` are gone. `allowBuilds` keeps `esbuild` only. `AGENTS.md` describes the three gates.
