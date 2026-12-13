# 0006. Slashless page URLs

## Status

Accepted.

## Superseded by

None.

## Context

Production returns 200 for both `/post/the-power-of-reduce` and `/post/the-power-of-reduce/`, with no `Location` header. The visible post, posts, and resume links on www.brophy.org have no trailing slash. `og:url` is slashless. Decision 0004 wrote `path/index.html`, so GitHub Pages served `/path/` and 301'd `/path` to the slashed URL.

## Decision

In-app links, canonical URLs, `og:url`, `twitter:url`, and share URLs have no trailing slash. The homepage stays `/`. The prerender writes a slashless page to `path.html`, which Pages serves at `/path` with 200. The same HTML is copied to `path/index.html` so `/path/` is also 200. On Pages, when both files exist, `/path` is served from `path.html` and does not redirect. `/` stays `index.html`. `404.html` stays the root 404 and is not copied to `404/index.html`.

## Alternatives

Writing only `path/index.html`. `/path` then 301s to `/path/`, which is the behavior this replaces. Writing only `path.html`. `/path/` then 404s on Pages, and production returns 200 for that URL.

## Consequences

`prerender/crawl.ts` chooses the `.html` filepath. `prerender/utils.ts` writes the slash copy. Routes in `app/routes.ts` are slashless. A trailing slash on a markdown page link is stripped before the crawl follows it.
