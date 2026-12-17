# 0012. Tag pages are noindex

## Status

Accepted.

## Superseded by

None.

## Context

Google Search Console flagged tag pages such as `/tag/vuex` as "Duplicate, Google chose different canonical than user". A tag page lists posts that already have their own canonical URLs.

## Decision

Every published `/tag/:tag` page includes `<meta name="robots" content="noindex, follow">`. `/`, `/posts`, `/resume`, and `/post/:slug` stay indexable. When `NOINDEX=true`, the document still emits one meta, `noindex, nofollow`, including on tag pages.

## Alternatives

Point each tag canonical at `/posts`. That answers the duplicate-canonical flag by giving up the tag URL, and it does not ask Google to keep following the post links on that page.

## Consequences

`app/actions/tag-page.tsx` sets `noindex` on `Document`. `app/actions/document.tsx` emits the robots meta. The prerender crawl still follows tag pages, per [0005](0005-crawl-ignores-robots-meta.md).
