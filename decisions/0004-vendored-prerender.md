# 0004. Vendor the Remix docs prerender

## Status

Accepted.

## Superseded by

The `path/index.html` filepath is superseded by [0006](0006-slashless-pages.md). The `SITE_BASE` strip is superseded by [0009](0009-drop-site-base.md). The vendored crawler stands.

## Context

GitHub Pages serves files. Remix 3.4 has no prerender API for this app. The Remix docs crawl at `a25228e9312d4cf416f0a75f8d63ef3cefcb0294` already fetches the router, writes `path/index.html`, keeps hydration comments, and rewrites script URLs to `.js`.

## Decision

Vendor `crawl.ts`, `utils.ts`, `html-parser.ts`, and an adapted `run.ts` under `prerender/`. `pnpm build` writes `build/`. HTML pages land at `path/index.html` because in-app links use a trailing slash. `build/404.html` comes from one unknown-URL fetch outside the crawl. `build/.nojekyll` is written so Pages does not run Jekyll. `SITE_BASE` is stripped from output paths and left in the HTML. The asset server `basePath` is `${SITE_BASE}/assets`, the public URL namespace from the installed assets README. Favicon, stylesheet, and image URLs use the same prefix and are served from `public/` with that prefix removed. Pagefind is not included.

## Alternatives

A hand-written list of paths. The shell already links the pages the crawl should emit, and a list would drift. Publishing `404/index.html` instead of `404.html`. Pages only treats the root file as the site 404.

## Consequences

`prerender/build.ts` is the production build. A 404 or 500 inside the crawl fails the build. Header links have to point at HTML pages, so `/posts/` and `/resume/` are placeholders until those issues replace them. The prerendered document still includes `run()`, the import map, and the hydration comments, so a click fetches another static file and swaps the top frame.
