# 0009. Drop the site base path

## Status

Accepted.

## Superseded by

None.

## Context

The site is live at `https://www.brophy.org`. Pages builds from `main` with an empty `SITE_BASE`. The GitHub Pages project preview under `/brophy.org` is no longer deployed. The prefix, the strip on output paths, and the route, asset, and markdown wiring existed for that preview.

## Decision

Remove `SITE_BASE` and the base-path helpers. Routes, asset URLs, markdown links, and the favicon are root-absolute. The prerender writes the request path as the file path. Canonical and social URLs still use `SITE_ORIGIN`, defaulting to `https://www.brophy.org`.

## Alternatives

Leave the empty-string path in place so a project-site preview could be turned back on. That code never runs in dev, CI, or production.

## Consequences

`app/site-base.ts` is gone. Absolute URLs live in `app/site-origin.ts`. `pages.yml` does not set `SITE_BASE`. `AGENTS.md` says not to add a base-path prefix.
