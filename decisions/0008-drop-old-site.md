# 0008. Drop the in-tree old site

## Status

Accepted.

## Superseded by

None.

## Context

`old/` was a side-by-side copy of the React Router app. The `rrv7-fly` tag already points at that app (`3cbbb0b`). Nothing outside `old/` reads it at build, prerender, or test time. The published posts and images already live in `posts/` and `app/images/public/`.

## Decision

Delete `old/`. The previous site is the `rrv7-fly` tag. Do not move that tag.

## Alternatives

Keeping `old/` in the tree so searches still find the old app. The tag already does that, and the folder was excluded from every check.

## Consequences

`AGENTS.md`, `README.md`, and `PLAN.md` point at `rrv7-fly`. Tooling no longer ignores `old/`.
