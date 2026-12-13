# 07. Build the posts index

## Context

`/posts/` is the blog. Compare with `https://www.brophy.org/posts`. The list is the first consumer of `posts/*.md`. The post page (issue 09) extends the same reader for full HTML.

PLAN.md, "Posts" and "Defaults".

## Scope

- Copy `old/posts/*.md` to `posts/` at the repo root (all 17 files, including drafts). Leave `old/posts/` in place so the archive stays complete. The new reader reads the root `posts/` directory.
- A reader module used by the posts controller:
  - Parse front matter (`title`, `author`, `postDate`, `tags`, optional `draft`, `crossPostName`, `crossPostUrl`, `crossPostExcerpt`).
  - Slug from the filename. Permalink `/post/${slug}/` with the trailing slash.
  - Tags split on comma.
  - Excerpt: `crossPostExcerpt` when set, otherwise the first paragraph of the rendered markdown. Store it as text or as the same inline HTML the live list shows (the live excerpt is the first paragraph's inner HTML).
  - Absolute display date from the UTC calendar day of `postDate`, the same string the live tooltip uses (`Nov 15, 2017`). Do not use `vague-time`.
  - Reading time from the markdown body. Omit it for cross-posts.
  - Drop drafts. Sort `postDate` descending.
- Published set is the 15 slugs in PLAN.md, in that order. A test locks the order, the draft exclusion, one excerpt, one cross-post URL, and the date string for `a-look-inside-vues-change-detection` (`Nov 15, 2017`).
- Route `posts` at `/posts/`. The page lists every published post: title, excerpt, date, reading time, tag links to `/tag/${tag}/`. Cross-post titles link to `crossPostUrl` in a new tab and show ` (${crossPostName}) ↗️`. They omit reading time.
- Tag links may 404 until issue 08. Title links to local posts may 404 until issue 09. That matches the route-by-route plan.
- Post-list styles from `old/app/styles/default.css` so the list matches the live page. Not the full post-body or prism CSS.
- Markdown rendering needs a library. Propose it under `## New dependencies` and wait for Matt's approval before adding it. Prefer the smallest parser that renders these files the way `marked` does today (GFM-ish, the inline HTML and CodePen blocks left intact). Do not add cheerio or vague-time.
- If the crawl from issue 05 fails because `/posts/` was a placeholder, replace the placeholder. `pnpm check` stays green.
- Header Blog link points at the route href.

## Out of scope

- The individual post template, highlighting, CodePen script, previous/next, tag pages, resume.
- Publishing drafts or adding `SHOW_DRAFT_POSTS`.
- Rewriting post prose.

## Dependencies

Issue 04 merged. Issue 05 merged if the header currently depends on a placeholder route. Issue 06 may merge in parallel; it does not block this page.

## Acceptance criteria

- `pnpm check` exits 0, including the reader tests.
- `/posts/` side by side with the live list: same 15 titles, same order, cross-posts go off-site, drafts absent.
- Desktop screenshot of the index, one caption. Do not commit the image.
- If a markdown dependency was added, the PR's `## New dependencies` names it, why, and what was not used, and Matt has approved it. If approval is still pending, leave the PR as a draft or stop before adding the dependency. Do not vendor a parser by pasting an unreviewed package.
- This PR targets `static`.

## Manual steps

Matt approves the markdown dependency if one is proposed. No DNS or Pages setting.
