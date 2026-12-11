# 0003. Keep the Remix skill

## Status

Accepted.

## Superseded by

None.

## Context

Photos decision 0040 (2026-12-09) kept `.agents/skills/remix/SKILL.md` after an eval. This repo should not re-run that eval. The starter already vendors the skill.

## Decision

Keep the skill at `.agents/skills/remix/SKILL.md`, copied from `remix-run/remix` at `380de46cea8935f134d2adf022d143886e312976` (the commit that last changed the file on main, and the file `remix new` already wrote). Do not edit the skill body. The installed `node_modules/remix/INDEX.md` wins when they disagree.

## Alternatives

Deleting the skill because the installed guides exist. Photos already measured that and kept the file. Re-running the eval here would repeat that work.

## Consequences

Agents read the skill for the Remix 3 mental model and the installed index before an unfamiliar API. A later Remix upgrade replaces the file from upstream rather than editing it in place.
