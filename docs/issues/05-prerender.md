# 05. Prerender the router to static HTML

## Context

GitHub Pages needs files on disk. The model is the Remix docs prerender, described in PLAN.md, "Prerender". Vendor that crawl and adapt it. Do not import `remix-docs-shared`. Do not add Pagefind.

Studied at remix-run/remix `a25228e9312d4cf416f0a75f8d63ef3cefcb0294`:

- `docs/shared/prerender/run.ts`
- `docs/shared/prerender/crawl.ts`
- `docs/shared/prerender/utils.ts`
- `docs/shared/prerender/html-parser.ts`
- `docs/site/scripts/prerender.ts` (how the docs app calls it)

## Scope

- Vendor those four modules under `prerender/` (or the layout the installed code suggests). Keep the crawl behavior: seed path, spider, HTML to `path/index.html`, other responses at their URL path, redirect pages, fail on unexpected non-OK, preserve hydration comments, rewrite script extensions to `.js`.
- A script `pnpm build` runs: empty `build/`, copy `public/`, crawl from `${SITE_BASE}/` through the app router, write `.nojekyll`, write `build/404.html` from one unknown-URL fetch that is **outside** the crawl (a 404 inside `crawl()` throws and fails the build).
- Strip `SITE_BASE` from output file paths and leave it in the HTML. `SITE_BASE=/brophy.org` must produce `build/index.html`, not `build/brophy.org/index.html`, and links in that file must start with `/brophy.org/`.
- Frame navigation against those files. The crawl keeps hydration comments, the import map, and the module script that calls `run()`, with `.tsx` script URLs rewritten to `.js` and prefixed with `SITE_BASE`. A click fetches the other prerendered HTML and swaps the top frame. There is no server at runtime, and this is not `remix/spa`. It has to work under `/brophy.org` on the Pages preview. Without JavaScript the same URL is still a normal document load.
- Empty `SITE_BASE` (the default for `pnpm check` and `pnpm dev`) writes the same relative files with root-absolute hrefs (`/posts/`).
- Wire `SITE_BASE` through route hrefs and the asset server's public URLs. Confirm the asset `basePath` against the installed assets README. Root-absolute URLs that will later come from markdown have to be prefixable in this same way.
- The not-found response is HTML in the site shell: a short "not found" message and a link home. Missing posts and unknown URLs both use it once those routes exist. For this PR, any unmatched path is enough.
- `onFinally` closes the asset server.
- Tests, using a small fixture router or the app router, that cover: `/` becomes `index.html`, a linked page becomes `that/index.html`, an asset is written, a 500 fails the crawl, the 404 body lands in `404.html` and does not fail the build, and the base path is stripped from disk paths only.
- Add decision `0004` recording the vendored crawler, `build/` as the output, trailing-slash `index.html`, `404.html`, `.nojekyll`, and the `SITE_BASE` strip. Link it from `decisions/README.md`.
- Replace the interim `build` script from issue 03. `pnpm check` now prerenders.

## Out of scope

- The Pages workflow (issue 06).
- Pagefind, a path inventory, RSS, or a sitemap.
- Changing homepage copy.
- Treating `404/index.html` as the Pages 404. It is not.

## Dependencies

Issue 04 merged to `static`. The homepage is linked from `/`, so a crawl from the root emits it.

## Acceptance criteria

- `pnpm check` exits 0, including the new tests and a prerender.
- `pnpm build` writes `build/index.html`, `build/404.html`, `build/.nojekyll`, and the favicon and logo.
- `SITE_BASE=/brophy.org pnpm build` keeps the prefix in hrefs and omits it from directory names. A test asserts this, not only a manual run. The same build's `index.html` still includes the frame runtime script, and that script URL starts with `/brophy.org/`.
- An unknown URL's HTML is the shell plus a not-found message. Desktop screenshot of that page in the PR, one caption. Do not commit the image.
- The PR says the result of crawling `/posts` once the homepage links to a route that does not exist yet: it must fail the build, or the header must not link a route the crawl will fetch as a document 404. Pick one and make `pnpm check` pass. Prefer rendering header links only for routes that exist, or giving `/posts/` and `/resume/` a minimal placeholder that later issues replace. Do not weaken the crawl to ignore 404s.
- This PR targets `static`.

## Manual steps

None.
