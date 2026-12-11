# 08. Build tag pages

## Context

`/tag/:tag/` filters the published list. Compare with `https://www.brophy.org/tag/vue/` (and the trailing slash the list already uses).

PLAN.md default: only tags that appear on a published post get a page. Any other tag 404s with the site 404. The live site returns 200 and an empty list, including `/tag/not-a-tag` and `/tag/microfrontend`.

## Scope

- Route with a tag param. `href({ tag })` is what the index links to.
- Heading `Posts tagged with <tag>`, then the same list component as issue 07, filtered to posts whose tags include that tag.
- The crawl must be able to reach every published tag from the index. It must not require a hand-written tag list.
- Unknown tags and the draft-only tag `microfrontend` hit the not-found response. Because the crawl fails on a linked 404, those URLs must not be linked. A direct fetch in a test asserts the 404.
- A test lists the published tags (vue, javascript, spa, performance, forms, vuex, remix, react-router, react, angularjs, functional, ssg, metalsmith, blog, angular, reactive, frp) and asserts `microfrontend` is absent.
- Tag heading styles from the old stylesheet.

## Out of scope

- Changing which posts are published.
- A tag index page. The live site does not have one.
- RSS.

## Dependencies

Issue 07 merged to `static`.

## Acceptance criteria

- `pnpm check` exits 0.
- `/tag/vue/` shows only the vue posts, in the same order as the main list.
- `/tag/microfrontend` and `/tag/not-a-tag` are the HTML 404, and the prerender still succeeds.
- Desktop screenshot of one tag page, one caption. Do not commit the image.
- This PR targets `static`.

## Manual steps

None.
