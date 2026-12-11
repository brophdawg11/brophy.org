# 11. Finish canonical, Open Graph, and analytics

## Context

The live `<head>` is inventoried in PLAN.md, "Document head". Page titles already come from issues 04, 09, and 10. This issue fills in the machine-readable tags and the analytics gate.

Preview builds set `NOINDEX=true` and must not load Google Analytics. Production (`NOINDEX` unset, empty `SITE_BASE`) loads GA `G-6VHREDE1NE` and does not noindex.

## Scope

- On every HTML page:
  - `og:site_name` = `brophy.org`
  - `twitter:card` = `summary`
  - `twitter:creator` = `@brophdawg11`
  - `image`, `og:image`, `twitter:image` = `${SITE_ORIGIN}/images/logo.png`
  - `link rel="canonical"` = `${SITE_ORIGIN}` plus the path, with the trailing slash (`/` for home)
- Post pages also set `og:title`, `twitter:title`, `og:url`, and `twitter:url` to the canonical post URL. Do not add `og:description`. The live posts do not have it.
- Resume keeps its title and description. Canonical uses `/resume/`.
- `NOINDEX=true` emits `noindex, nofollow` and omits the analytics snippets.
- `NOINDEX` unset emits the same gtag snippet as `old/app/root.tsx` (`https://www.googletagmanager.com/gtag/js?id=G-6VHREDE1NE` and the inline config). It does not emit robots noindex.
- `SITE_ORIGIN` defaults to `https://www.brophy.org`.
- Image URLs in the meta tags include `SITE_BASE` when it is set, so the preview does not point at `github.io/images/...` without the repo prefix. Canonical and OG URLs use `SITE_ORIGIN`. The preview workflow sets that to `https://brophdawg11.github.io`. Production keeps `https://www.brophy.org` (issue 12).
- Tests: homepage canonical and image URL; a post's `og:url`; noindex present and gtag absent when `NOINDEX=true`; gtag present and noindex absent when it is unset.
- Copy `old/public/images/logo.png` is already in `public/` from issue 04. Do not switch the card image to `twitter-card.jpg`. That file is unused. Do not copy it unless something references it.

## Out of scope

- A sitemap, RSS, or `robots.txt`. `noindex` on the preview is the robots behavior we want. Production has no `robots.txt` today.
- Changing visible copy.
- JSON-LD.

## Dependencies

Issues 06, 09, and 10 merged, so home, posts, and resume all exist and the preview workflow's `NOINDEX` flag is already defined.

## Acceptance criteria

- `pnpm check` exits 0.
- `pnpm build` HTML for `/`, a post, and `/resume/` contains the tags above, with www canonicals and no gtag.
- `NOINDEX=true pnpm build` HTML contains `noindex` and does not contain `G-6VHREDE1NE`.
- `NOINDEX` unset contains the gtag snippet and no `noindex`.
- No screenshots. The head is not visible UI. Paste the relevant `<head>` lines in the PR as the proof.
- This PR targets `static`.

## Manual steps

None. This does not turn on analytics for the preview. Production analytics starts when issue 12's build runs on `main`.
