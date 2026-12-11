# 0005. The prerender crawl ignores robots meta

## Status

Accepted.

## Superseded by

None.

## Context

The preview build sets `NOINDEX=true`, and the document emits `<meta name="robots" content="noindex, nofollow">`. The vendored crawler treated that `nofollow` as an instruction to stop following links. The preview artifact then contained the homepage and `404.html`, and `/posts/` and `/resume/` were the 404 page.

## Decision

`noindex` and `nofollow` on `<meta name="robots">` and `<meta name="googlebot">` are for search engines. The prerender crawl ignores them. It still writes the page and follows its internal links. A `rel="nofollow"` on an individual link is unchanged.

## Alternatives

Drop `nofollow` from the preview meta and keep the crawler's search-engine behavior. The meta is the right signal for crawlers that are not us, and the crawl would still be one meta edit away from skipping the site again.

## Consequences

`prerender/crawl.ts` does not read robots meta. A preview build with `NOINDEX=true` still emits every page the shell links to.
