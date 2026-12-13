# 0002. Agent gate

## Status

Accepted.

## Superseded by

The lefthook pre-commit is superseded by [0007](0007-dev-gates.md). The rest of this gate stands.

## Context

Agents need one command that means the tree is ready, adapted from photos decisions 0020 and 0021. Photos is a UI-plus-Python monorepo. This repo is one static site.

## Decision

`pnpm check` runs `format:check`, oxlint (type-aware, deny warnings) and knip, `tsc --noEmit`, `remix test`, and `pnpm build`. Lefthook's pre-commit runs that command and skips when `core.hooksPath` is already set, without `--force`. CI on push and pull_request runs the same command on Node 24 with a frozen lockfile. Oxfmt uses no semicolons, single quotes, and width 100, and ignores markdown. UI pull requests include 1–2 desktop screenshots with a one-line caption, not committed. Bugbot comments only and does not autofix. No Python, no coverage percentage, and no mobile-first redesign.

## Alternatives

Keeping the photos engine checks (uv, Ruff, ty, pytest) or a separate lint script that is not what CI runs. Those do not apply to this package, and a second command lets a green local run disagree with CI.

## Consequences

From this record on, a pull request is not done until `pnpm check` exits 0. `old/` stays out of the TypeScript program, oxlint, oxfmt, and knip. `AGENTS.md` states the screenshot and review-reply rules.
