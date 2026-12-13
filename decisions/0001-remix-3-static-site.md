# 0001. Remix 3 static site

## Status

Accepted.

## Superseded by

The in-tree `old/` reference is superseded by [0008](0008-drop-old-site.md). The Remix 3 static site stands.

## Context

brophy.org is a React Router 7 app on Fly. The replacement is a static site on GitHub Pages. `old/` keeps the previous app as a content and appearance reference.

## Decision

Rebuild on Remix 3 (`remix`), not React Router. Do not port JSX, hooks, loaders, actions, or file routes from `old/`. Do not import `old/`. Prerender to HTML and serve the files from GitHub Pages. There is no production Node server.

## Alternatives

Staying on React Router 7 and generating a static build from it. That keeps the React idioms this migration is dropping.

## Consequences

`PLAN.md` is the source of truth for the route list and the prerender. `AGENTS.md` repeats the standing rule. Issues after this record implement pages against the Remix 3 router.
