# 09. Build the post page

## Context

`/post/:slug/` is one article. Compare a long post (`/post/the-power-of-reduce`), an image post (`/post/beware-hidden-inputs-in-angular-filters`), a CodePen post (`/post/progressively-enhanced-form-validation`), and a cross-post stub (`/post/future-flags`) with the live site.

PLAN.md, "Posts" and "Defaults".

## Scope

- Route `/post/:slug/`. The reader from issue 07 grows a full-body render. Unknown slugs and drafts return the HTML 404. Do not port the `error` and `404` slug traps.
- Article: `h1`, date, reading time (omitted for cross-posts), tag links, body HTML, share and discuss links, previous and next.
- Previous is the next older published post. Next is the next newer one. Cross-posts stay in that sequence. The first and last posts omit the missing side.
- Share URL is `https://twitter.com/share?text=${title}&url=${SITE_ORIGIN}${permalink}`. Discuss URL is `https://twitter.com/search?q=${SITE_ORIGIN}${permalink}`. Both are normal links with `target="_blank"` and `rel="noopener noreferrer"`. No `window.open`.
- Markdown body is rendered as HTML inside the article. Inline HTML in the posts (CodePen nodes, `<style>` in the Vue change-detection post, images) stays. Local image paths keep working. With `SITE_BASE` set, those root-absolute URLs are prefixed; the source markdown is not edited.
- Highlight fenced code for the languages the posts use (`javascript`, `js`, `html`, `bash`, `json`, `markdown`). An unknown language renders the plain code and does not throw.
- When the rendered HTML contains `class="codepen"`, include `<script async src="https://static.codepen.io/assets/embed/ei.js">`. Do not inject it from a client component.
- Copy the post images from `old/public/images/post/` into `public/images/post/`.
- Post body styles and prism styles from `old/app/styles/default.css` and `old/app/styles/prism.css`.
- Document title is the post title. Issue 11 adds the rest of the OG tags. Setting `<title>` here is required so the page is identifiable.
- Tests: one fixture post renders a heading and a code block; a missing slug is 404; a draft slug is 404; previous/next for a middle post match the sorted list; a cross-post omits reading time.
- The prerender emits all 15 published slugs and does not emit the two drafts.

## Out of scope

- Changing post prose, adding `og:description`, analytics, or a client router.
- Making cross-post local pages redirect to the Remix blog. The list links out. The local URL still renders, as it does today.
- Tag page changes, unless a shared list component needs a small adjustment.

## Dependencies

Issue 07 merged. Issue 08 should be merged so tag links on the article resolve. If 08 is not merged yet, do not block the article body, but do not merge this PR with tag links that fail the crawl.

## Acceptance criteria

- `pnpm check` exits 0, and `build/` contains `post/<slug>/index.html` for each published slug and not for the drafts.
- The four comparison URLs above match the live page's content: title, body, images, code blocks, CodePen frames, previous/next labels.
- A missing slug is the shell 404, not a 500.
- Desktop screenshots: one standard post and one CodePen or image post, each with a caption. Do not commit the images.
- This PR targets `static`.

## Manual steps

None, unless a highlighter dependency was not covered by the approval in issue 07. If this PR adds one, propose it under `## New dependencies` and wait for Matt.
