# brophy.org on Remix 3 and GitHub Pages

Planning document for rebuilding [brophy.org](https://www.brophy.org) as a Remix 3 static site. Implementation happens later, one issue at a time, on the long-lived `static` branch. This PR does not change the site.

`main` keeps serving the current Fly app until the switchover in [Switchover](#switchover). All implementation pull requests target `static`.

## Goals

- Stop depending on Fly for this site. Publish prerendered HTML to GitHub Pages.
- Rebuild on Remix 3 (`remix` in [remix-run/remix](https://github.com/remix-run/remix)), using that repo's docs-site prerender as the model.
- Keep every public URL that the live site actually serves, except `/playground`, which is dropped.
- Preview the new site from `static` at `https://brophdawg11.github.io/brophy.org/` while `https://www.brophy.org` stays on Fly.
- Make the repo hands-off for agents, following the photos repo's lint, test, and review setup, adapted to one package.

## Non-goals

- Porting React components, hooks, loaders, actions, or file-based route modules from the current app.
- Keeping a Node server in production. Remix runs in `pnpm dev` and during prerender. GitHub Pages serves files.
- Adding RSS, a sitemap, search, or Pagefind. The live site has none of these. See [Open questions](#open-questions).
- Doing DNS, GitHub Pages settings, or the Fly teardown from an agent. Those steps are in [Switchover](#switchover). Matt does them.

## Standing rule

Use idiomatic Remix 3. This is the `remix` package, not React, React Router, or Remix 2.

Do not port JSX React components, hooks, loaders, actions, or route modules from `old/`. `old/` is a side-by-side reference for content and appearance. Rethink each page with the Remix 3 router (`app/routes.ts`, `app/router.ts`, controllers in `app/actions/`), Remix components, built-in modules, and web platform APIs.

Read `node_modules/remix/INDEX.md` before using an unfamiliar API. Do not import from `old/`.

This rule goes in the new `AGENTS.md` (issue 03) and stays there.

## Current site

React Router 7.6 (`react-router` / `@react-router/*`) on Vite, Node 22, npm, deployed to Fly app `brophy-org` (`fly.toml`, `Dockerfile`, `.github/workflows/fly-deploy.yml` on push to `main`). `IS_FLY=true` in the image turns on Google Analytics `G-6VHREDE1NE`.

Flat file routes in `app/routes/`. Markdown posts in `posts/`, read with `node:fs` on each request. No database, sessions, cookies, or auth.

### Routes

| URL | What it is | New site |
| --- | --- | --- |
| `/` | Homepage. Header, logo, blurb, footer. | Keep |
| `/posts` and `/posts/` | Reverse-chronological list. Both return 200. | Keep |
| `/post/:slug` and `/post/:slug/` | One post. Both return 200 for a real slug. | Keep |
| `/tag/:tag` and `/tag/:tag/` | Posts with that tag. List links use a trailing slash. Any tag string returns 200, including unknown tags and the draft-only tag `microfrontend` (empty list). | Keep the linked tag pages. See defaults below. |
| `/resume` and `/resume/` | Resume. | Keep |
| `/playground`, `/playground/autocomplete` | OMDB demo. Needs `OMDB_API_KEY`. Client `useFetcher` search. | Drop. These URLs 404. |
| anything else | Splat loader throws a `text/plain` 404. `/.well-known/appspecific/com.chrome.devtools.json` is the same 404 without extra logging. | HTML `404.html`. No devtools special case. |
| `/post/:slug` when the file is missing | `getPost` throws. The route error boundary rethrows. Live response is **500**, not 404. Slugs `error` and `404` are hardcoded traps in the loader. | HTML 404. Do not port the traps. |
| `/rss.xml`, `/feed.xml`, `/atom.xml`, `/feed`, `/sitemap.xml`, `/robots.txt`, `/blog`, `/about`, `/contact` | 404 today. | Stay absent. |
| `/posts/:slug` | 404. Posts are not nested under `/posts`. | Stay 404. |

`https://brophy.org/` and `https://www.brophy.org/` both return 200 with no redirect. Canonical tags in the app use `https://www.brophy.org`. There is no `<link rel="canonical">`.

No redirect table in the app or in `fly.toml`.

### Posts

Seventeen markdown files. `front-matter` attributes:

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | |
| `author` | yes | Always Matt Brophy. |
| `postDate` | yes | `YYYY-MM-DD` or full ISO timestamp. |
| `tags` | yes | Comma-separated. Split on comma, not trimmed in the current code. Tags in the files have no spaces. |
| `draft` | no | `true` hides the post from `getPosts()`. |
| `crossPostName` | no | Appended on the list title, with an arrow. |
| `crossPostUrl` | no | List title links here, `target="_blank"`, instead of the local permalink. |
| `crossPostExcerpt` | no | Excerpt source when set. Otherwise the first `<p>` of the rendered body. |

`getPosts()` drops drafts unless `SHOW_DRAFT_POSTS=true`, then sorts `postDate` descending. `getPost(slug)` does **not** check `draft`, so a draft URL returns 200 if you know it. Drafts are not linked from the index.

Published, newest first:

| Slug | Date | Tags | Notes |
| --- | --- | --- | --- |
| `future-flags` | 2023-03-17 | remix, react-router, react, javascript | Cross-post. Body is empty. List links to the Remix blog. `/post/future-flags` still 200. |
| `lazy-loading-routes` | 2023-03-10 | remix, react-router, react, javascript, performance | Cross-post, same shape. |
| `react-routering-remix` | 2022-11-02 | remix, react-router, react, javascript | Cross-post, same shape. |
| `progressively-enhanced-form-validation` | 2020-02-16T20:00:00 | vue, javascript, spa, forms | Images and CodePen embeds. |
| `instance-aware-vuex-modules-3` | 2020-02-16T19:00:00 | vue, vuex, javascript, spa | |
| `instance-aware-vuex-modules-2` | 2020-01-26T18:00:00 | vue, vuex, javascript, spa | CodePen embeds. |
| `instance-aware-vuex-modules-1` | 2020-01-26T17:00:00 | vue, vuex, javascript, spa | |
| `async-loading-patterns-in-vue` | 2020-01-20 | vue, javascript, spa, performance | |
| `the-power-of-reduce` | 2019-01-28 | javascript | |
| `a-look-inside-vues-change-detection` | 2017-11-15 | vue, javascript, spa | Inline `<style>`, CodePen embeds. |
| `building-a-blog-with-metalsmith` | 2017-02-15 | ssg, javascript, metalsmith, blog | |
| `nested-reactive-forms-in-angular2-continued` | 2017-02-09 | angular, javascript, functional, reactive, frp | |
| `nested-reactive-forms-in-angular2` | 2017-02-08 | angular, javascript, functional, reactive, frp | |
| `beware-hidden-inputs-in-angular-filters` | 2017-01-14 | angularjs, javascript, functional | Local images. |
| `my-journey-to-metalsmith` | 2016-12-27 | ssg, javascript, metalsmith | |

Drafts, not on the index: `view-model-props` (2021-01-24), `vue-microfrontends` (2020-03-31, only source of the `microfrontend` tag).

Permalinks are `/post/${filename without .md}`. Excerpt is the first paragraph, tags stripped. `reading-time` on the markdown source. `vague-time` relative date ("3 years ago") computed per request; the `title` tooltip is an absolute date like `Nov 15, 2017`, using the UTC calendar day of `postDate`.

Previous/next on a post uses that same sorted list. "Previous" is the older post (`index + 1`), "next" is the newer (`index - 1`). Cross-posts are included. Reading time is omitted for cross-posts.

Fenced code languages in the posts include `javascript`, `js`, `html`, `bash`, `json`, and `markdown`. Prism is loaded for `bash`, `json`, `typescript`, and `markdown` only. Unknown languages must not fail the build.

CodePen embeds are `<p class="codepen" ...>` in the markdown. A client effect injects `https://static.codepen.io/assets/embed/ei.js` when those nodes exist. Twitter "share" is an anchor plus `window.open`.

### Document head

On every page, from `app/root.tsx`:

- `lang="en"`, charset, viewport
- title `Matt Brophy | Web Developer`
- description `Matt Brophy's Personal Website`
- `og:site_name` = `brophy.org`
- `twitter:card` = `summary`
- `twitter:creator` = `@brophdawg11`
- `image`, `og:image`, `twitter:image` = `https://www.brophy.org/images/logo.png`

`public/images/twitter-card.jpg` is unused.

Post pages replace the title and add `og:title`, `twitter:title`, `og:url`, and `twitter:url` (`https://www.brophy.org/post/${slug}`, no trailing slash). They do not set `og:description`.

Resume title and description are `Matt Brophy's Resume`.

No favicon `<link>`. Browsers request `/favicon.ico`, which exists. Stylesheet and script URLs are root-absolute (`/assets/...`).

Analytics snippets render only when `IS_FLY=true`.

### Chrome around every page except playground

Header links: Home `/`, Blog `/posts`, Resume `/resume`. Icons `home`, `chat`, `doc-text-inv`.

Footer links: GitHub, Instagram, Twitter (`https://www.github.com/brophdawg11`, `https://www.instagram.com/brophdawg11`, `https://www.twitter.com/brophdawg11`). The RSS item is commented out.

Footer lines: built with React and Remix; stored in this GitHub repo; hosted on Fly; Font Awesome via Fontello; copyright year from `new Date().getFullYear()`.

Homepage adds class `s-homepage`: the column is vertically centered. Logo `/images/logo.png` (75×101, alt `Matt Brophy Logo`), `h1` Matt Brophy, two description paragraphs. Remix and Shopify links open in a new tab.

### Resume

Data lives in `app/ts/resume.ts`, not markdown. Header (headshot `/images/headshot.jpg`, name, title, Philadelphia, `matt@brophy.org`, website link to `/`, GitHub), Key Skills, Work Experience, Education. Job titles and bullets are markdown strings rendered with `marked`, then the wrapping `<p>` is stripped. Nested bullets are arrays.

### Styles and assets

- `app/styles/app.css`: reset, CSS variables, a local "system" font stack, Fontello icon font inlined as base64 woff and truetype, icon classes `fa-*`. `--serif` names `PT Serif`, but no stylesheet loads that font, so it falls back to `serif`.
- `app/styles/default.css`: page shell, circle links, homepage, post list, post body (`.u-post-styles`), tags.
- `app/styles/prism.css`: code blocks.
- `app/styles/resume.css`: resume only.

`public/`: `favicon.ico`, `images/logo.png`, `images/headshot.jpg`, `images/twitter-card.jpg`, and the post images under `images/post/`.

### Server-only behavior to replace at build time

- Reading and parsing `posts/*.md`.
- Markdown to HTML, highlighting, excerpts.
- Relative dates and the copyright year, both computed per request today.
- The analytics gate (`IS_FLY`).
- The playground's OMDB fetch. Dropped with the route.

There is no other server work. The published site has no forms except the dropped playground.

## Defaults this plan uses

These are decisions, not leftovers. Issues implement them. [Open questions](#open-questions) are the ones worth changing before the matching issue is filed.

- Draft files stay in `posts/` and are not published. Nothing links to them, and the crawl will not emit them. The live site returns 200 for a known draft URL; the new site 404s. A public draft URL is not a draft.
- A tag page exists only for tags on published posts. Other `/tag/:tag` URLs 404. The live site returns 200 and an empty list for any string.
- The visible date is the absolute date already used as the tooltip (`Nov 15, 2017`). `vague-time` would freeze on the day of the prerender.
- In-app links and canonical paths have no trailing slash (`/posts`, `/post/<slug>`, `/tag/<tag>`, `/resume`). The homepage is the site root. The prerender writes `path.html`, which GitHub Pages serves at `/path` with 200. The same HTML is also written to `path/index.html` so `/path/` is 200 with no redirect, matching production. `https://www.brophy.org/post/the-power-of-reduce` and the slashed URL both return 200 and no `Location`.
- Canonical host is `https://www.brophy.org`, matching the current OG tags. At switchover, set the Pages custom domain to `www.brophy.org` so the apex redirects to www. Today both hosts return 200.
- The preview build sets `noindex, nofollow` and does not embed analytics. Canonical, OG, and other absolute URLs use `SITE_ORIGIN`, which the preview workflow sets to `https://brophdawg11.github.io`. The production origin is only the cutover build.
- Production build embeds the existing GA tag. Preview does not.
- Footer on the new site says it is built with Remix and hosted on GitHub Pages. The preview is not on Fly, and the page is not a React app.
- Share-on-Twitter is a normal link. The popup script goes away. The page works without JavaScript.
- CodePen's embed script is a `<script async src="https://cpwebassets.codepen.io/assets/embed/ei.js">` in the post document when the HTML contains `.codepen`, so a full load still embeds. Frame navigation does not run that inserted script. After the top frame's `reloadStart` finishes, the client entry calls `window.__CPEmbed()` when `.codepen` nodes are present, loading the script once if a full load has not already done so.
- Missing posts and unknown URLs share one HTML 404 in the site shell. The live missing-post 500 and the plaintext splat 404 both go away.
- No new RSS or sitemap.

## Architecture

One package at the repo root, next to `old/`.

Follow the starter and the routing guide, not the old `app/routes/*.tsx` files:

- `app/routes.ts` is the URL contract. `get()` leaves and `routes.thing.href(...)` for every internal URL. No string paths scattered through components.
- `app/router.ts` builds the router: asset server, `public/` for the favicon, `render()` middleware, then `router.map`.
- Controllers in `app/actions/` return `context.render(...)`. Shared chrome is a Remix component that takes children, called by each action. There is no route-module layout and no `<Outlet>`.
- `server.ts` exists for `pnpm dev` only. `pnpm dev` is `node --watch`. There is no HMR process.
- Pages are documents that boot Remix 3's client frame runtime. `app/actions/public/entry.ts` calls `run()`. After that, a same-origin click fetches the destination's prerendered HTML and swaps the top frame in the current document. There is no server at runtime. This has to work under `SITE_BASE=/brophy.org` on the Pages preview: clicking between pages there must not do a full document reload. Without JavaScript, the same link is an ordinary document load. Do not switch this to `remix/spa`, which runs the router in the browser and does not fetch the prerendered pages. Named frames are not required. Do not add a second client router.
- `SITE_BASE` is `''` in dev, CI, and the eventual production build. The Pages preview build sets `SITE_BASE=/brophy.org` (no trailing slash). Route patterns and asset URLs are prefixed with it. See [Prerender](#prerender).
- `SITE_ORIGIN` defaults to `https://www.brophy.org`.
- `NOINDEX=true` only on the preview build.
- Posts stay markdown files in `posts/`. A build-time module reads them. Production dependencies for markdown and highlighting need Matt's approval in that PR (see `AGENTS.md`). Do not add cheerio, vague-time, or a React stack. Front matter and "first paragraph" can be small local code.
- Resume content can stay a typed module. Render its markdown at render time. Do not convert it to React components.
- `app/styles/public/site.css` is the shared stylesheet: variables, reset, icon font, and element defaults. A rule used in one component lives in that component's `css()` mixin. Post prose, code, and Prism styles are `app/styles/public/markdown.css`, linked only on pages that render markdown. Do not rewrite the icon font.
- Images live in `app/images/public/` and are referenced with `getHref()`, so production URLs are fingerprinted. `public/` holds `favicon.ico` only.
- `old/` is excluded from typecheck, lint, knip, and tests.

`pnpm dev` serves the router at `/` with an empty base, for side-by-side comparison with the Fly site. `pnpm build` prerenders into `build/`.

## Prerender

Studied on remix-run/remix `main` at `a25228e9312d4cf416f0a75f8d63ef3cefcb0294`.

The docs site does not use a published prerender API. `docs/site/scripts/prerender.ts` builds the same router the server uses and calls `prerender()` from `docs/shared/prerender/run.ts`. That helper:

1. Copies `publicDirs` into `outputDir` (`build/site` for the docs site, overridable with `--dir`).
2. Calls `crawl()` (`docs/shared/prerender/crawl.ts`).
3. Writes each result with `writeResult()` (`docs/shared/prerender/utils.ts`).
4. Optionally runs Pagefind. The docs script passes an explicit path list because some docs URLs are `nofollow` or only referenced from frames. It also discovers public module hrefs.

`crawl()`:

- Seeds `/` (or an explicit list), spiders by default, concurrency 16.
- Calls `router.fetch(new Request('http://localhost' + pathname))`.
- HTML responses are recorded at `pathname`. `/` becomes `/index.html`. A pathname that already ends in `/` becomes `.../index.html`. A slashless page becomes `pathname.html` (`/posts` → `/posts.html`), and the same HTML is copied to `pathname/index.html`.
- Non-HTML responses (scripts, CSS, images) keep the URL path as the filepath.
- Redirect statuses become a small HTML page with `meta http-equiv="refresh"` and `rel="canonical"`. Internal `Location`s are enqueued. We have no redirects to emit. Keep the behavior in the vendored crawler.
- The crawler throws on any other non-OK response, which fails the prerender. That is what we want for a broken internal link.
- Links come from `<a href>` and `<link rel="alternate">`, skipping `rel="nofollow"`, `#`, `mailto:`, `tel:`, `javascript:`, `data:`, and absolute `http(s)` or protocol-relative URLs. A `<meta name="robots">` or `googlebot` `noindex` or `nofollow` does not stop the crawl. Those directives are for search engines. The preview sets both, and the crawl still follows every internal link. Assets come from `<link href>`, `<script src>`, and `<img src>`.
- `url()` inside CSS is not discovered. The icon font is inlined. Images and stylesheets are linked from the HTML, so the crawl fetches their fingerprinted asset URLs. `public/` is copied for the favicon.

`writeResult()` preserves Remix hydration comments (`<!-- rmx:h:* -->`) while rewriting `.tsx` / `.jsx` / `.mts` script URLs to `.js`. Keep that. The prerendered HTML has to boot `run()` so a click fetches another prerendered page and swaps the top frame. Dropping the hydration comments, the module script, or the import map breaks that. Those URLs are prefixed with `SITE_BASE` like every other root-absolute URL.

### What we change

Vendor `crawl.ts`, `utils.ts`, `html-parser.ts`, and `run.ts` into this repo (suggested path `prerender/`). Do not depend on `remix-docs-shared`. Do not add Pagefind or the docs path inventory.

Our script:

- Deletes `build/` and prerenders into `build/`.
- Copies `public/` first, then crawls. That covers `favicon.ico`. Stylesheets and images are crawled from the links in the rendered HTML.
- Seeds the crawl at `${SITE_BASE}/` and spiders. New pages get picked up because the shell links to them. No hand-maintained path list.
- Writes `.nojekyll` at the output root. GitHub Pages runs Jekyll otherwise, and Jekyll ignores paths that start with `_`. The docs site uses an `_assets` directory; we should not need one, and `.nojekyll` is still required.
- Fetches one unknown URL outside the crawl, because a 404 would fail `crawl()`. Writes that HTML to `build/404.html`. GitHub Pages only treats a root file of that name as the site 404. `404/index.html` does not count. The response status during prerender can be 404; the file is what Pages serves, with its own 404 status.
- Strips `SITE_BASE` off output paths. The preview router generates `/brophy.org/posts`, and the crawl would otherwise write `build/brophy.org/posts.html`. Pages already mounts the artifact at `/brophy.org/`, so the file must be `build/posts.html` while the HTML still says `href="/brophy.org/posts"`. An empty `SITE_BASE` writes the same paths and leaves hrefs at `/posts`.
- Rewrites markdown image URLs to asset-server hrefs, and prefixes other root-absolute markdown URLs (`/post/...`) with `SITE_BASE`. Do not rewrite the markdown files.

`pnpm build` is this script. It closes the asset server when it finishes (`onFinally` in the docs script).

Local check, after the homepage exists: `SITE_BASE=/brophy.org pnpm build` produces `build/index.html` whose internal links start with `/brophy.org/`, and does not produce `build/brophy.org/`.

## GitHub Pages preview

Project site for `brophdawg11/brophy.org`: `https://brophdawg11.github.io/brophy.org/`.

Workflow `.github/workflows/pages.yml`, push to `static` only. Do not deploy on pull requests. There is one Pages site per repo; a PR deploy would replace the preview.

The job installs with pnpm, runs `pnpm build` with `SITE_BASE=/brophy.org`, `SITE_ORIGIN=https://brophdawg11.github.io`, and `NOINDEX=true`, uploads `build/` with `actions/upload-pages-artifact`, and deploys with `actions/deploy-pages`. Permissions: `contents: read`, `pages: write`, `id-token: write`. Concurrency group `pages`, cancel in progress.

CI on pull requests runs `pnpm check`, which builds with an empty base. The preview workflow rebuilds with the prefix. Tests cover both.

Matt's manual step, once: Settings, Pages, Build and deployment, Source = GitHub Actions. The first Actions deploy does not run until that is set. The repo is public, which is what GitHub Free requires for Pages.

This workflow does not run on `main`. Merging `static` does not publish until [Switchover](#switchover).

## Agent tooling

Mirror `brophdawg11/photos`, flattened to one package. Drop the Python engine, uv, Ruff, ty, pytest, the coverage gate, `spec/`, the photo-library import bans, and the mobile-first product rule. The visual target is the live site, not a new layout.

| Piece | This repo |
| --- | --- |
| Package manager | pnpm `12.29.0`, `packageManager` field, `engines.node` `>=26.15.0`. `.node-version` is `26.15.0`. `scripts/ensure-pnpm.mjs` as `preinstall`. |
| `pnpm check` | `format:check`, then lint (`oxlint --type-aware --deny-warnings --format=agent` and `knip`), then `tsc --noEmit`, then `remix test`, then `pnpm build`. |
| Gates | CI (`.github/workflows/ci.yml`, status check `CI / check`) is the required merge gate and runs `pnpm check`. `.githooks/pre-commit` checks staged files with oxfmt and oxlint and does not auto-fix. `.githooks/pre-push` runs `pnpm check`. `prepare` points `core.hooksPath` at `.githooks` only when it is unset. Cursor hooks in `.cursor/hooks.json` format a file after an agent edit and run `pnpm check` when the agent stops. |
| Oxlint | Categories correctness, suspicious, and perf. `app/**/*.ts(x)` except tests: `max-lines` 500, `complexity` 15. No photo-specific `no-restricted-imports`. |
| Oxfmt | No semicolons, single quotes, width 100. Ignore `**/*.md`. |
| TypeScript | `strict`, `verbatimModuleSyntax`, `noUncheckedIndexedAccess`, `jsx` `react-jsx`, `jsxImportSource` `remix/component`. Exclude `old/` and `build/`. |
| CI | `.github/workflows/ci.yml` on push and pull_request. Node from `.node-version`, pnpm cache, `pnpm install --frozen-lockfile`, `pnpm check`. No Python. |
| `AGENTS.md` | Photos' dependency, test, PR, and review rules, plus the standing Remix 3 rule. UI screenshots: 1–2 desktop shots with a one-line caption, GitHub-hosted or a cursor.com artifact URL, not committed. No phone shots. No shots when the PR has no new UI. |
| Decisions | `decisions/` append-only, copy `0000-template.md`. Seed 0001 Remix 3 static site, 0002 the agent gate, 0003 keep the Remix skill. Later issues add a record when they choose something (prerender and the base path). |
| Skill | `.agents/skills/remix/SKILL.md`, copied from `remix-run/remix` `.agents/skills/remix/SKILL.md`. Photos keeps it at `ui/.agents/skills/remix/SKILL.md` because that app lives in `ui/`. The photos eval (decision 0040, 2026-12-09) is why we keep the file. Do not re-run that eval. The installed `node_modules/remix/INDEX.md` still wins when they disagree. |
| PR template | Photos' template without the spec checkbox. Decision record, weed-to-rule, prove-it-works, screenshots, new dependencies. |
| Bugbot | `.cursor/config/bugbot.yaml` copied as-is: every push, not drafts, comments only, no autofix. It reads the file from the PR base, so it applies to later PRs after this lands on `static`. |
| `@brophbot` | `.github/workflows/brophbot-mention.yml` copied as-is. An issue comment from `brophdawg11` that contains `@brophbot` assigns `brophbot` (remove and re-add if already assigned) and reacts with eyes. That assignment is what starts the implementation agent. Comments on pull requests are ignored. |

Behavior changes ship with tests. A bug fix starts from a failing test. A function at complexity 5 or below, with no regular expression, does not get a test whose only purpose is to exist. TypeScript complexity is measured with [cccc](https://github.com/moznion/cccc), same as photos. Do not edit lint, test, or tsconfig to make a check pass. A suppression names the rule. No file-wide disable.

Production dependencies are proposed under `## New dependencies` and wait for Matt. Dev tooling does not, and it is still listed there.

`old/` must not be part of `pnpm check`.

## Parity checklist

Checked against `https://www.brophy.org` on 2026-12-11. An implementation PR that finishes a row should say so.

- [ ] `/` matches the live homepage: centered column, circle header, logo, heading, both blurbs, circle footer, credit lines, copyright. Footer wording follows the defaults above.
- [ ] `/posts` lists the 15 published posts, newest first, with excerpt, absolute date, reading time, and tag links. Cross-posts show the external title link and the arrow, and omit reading time.
- [ ] Each published `/post/:slug` renders the markdown, highlighted code, local images, CodePen embeds, previous/next, and the share and discuss links.
- [ ] The three cross-post slugs still render their (mostly empty) local page.
- [ ] `/tag/:tag` for every tag on a published post, with the heading and the filtered list.
- [ ] `/resume` matches the live resume, including the headshot and markdown in the job entries.
- [ ] Head tags listed in [Document head](#document-head), with slashless canonical paths and `SITE_ORIGIN`.
- [ ] `/favicon.ico` and the image files resolve under the preview base path.
- [ ] Unknown URLs and missing post slugs serve the HTML 404.
- [ ] `/playground` and `/playground/autocomplete` 404.
- [ ] Drafts are not linked and are not in `build/`.
- [ ] Preview HTML is `noindex` and has no analytics snippet. Internal links are prefixed with `/brophy.org`.
- [ ] Slashless `/posts`, `/post/:slug`, `/tag/:tag`, and `/resume` reach the page (Pages redirect or a direct file).
- [ ] `pnpm check` is green.

## Issue order

Each file in `docs/issues/` is one agent PR into `static`. Do not start an issue before its dependencies have merged.

| Issue | Title |
| --- | --- |
| [01](docs/issues/01-move-site-to-old.md) | Move the current site to `old/` and delete the Fly deploy workflow |
| [02](docs/issues/02-scaffold-remix-3.md) | Scaffold the Remix 3 app at the repo root |
| [03](docs/issues/03-agent-tooling.md) | Add the agent gate, docs, and brophbot workflow |
| [04](docs/issues/04-homepage.md) | Build the homepage and site shell |
| [05](docs/issues/05-prerender.md) | Prerender the router to static HTML |
| [06](docs/issues/06-github-pages-preview.md) | Deploy `static` to GitHub Pages |
| [07](docs/issues/07-posts-index.md) | Build the posts index |
| [08](docs/issues/08-tag-pages.md) | Build tag pages |
| [09](docs/issues/09-post-page.md) | Build the post page |
| [10](docs/issues/10-resume.md) | Build the resume |
| [11](docs/issues/11-metadata-and-analytics.md) | Finish canonical, Open Graph, and analytics |
| [12](docs/issues/12-production-cutover-build.md) | Switch the Pages workflow to the production build |

Issues 01 and 02 land before `pnpm check` exists. From issue 03 on, every PR leaves `pnpm check` green. UI issues include desktop screenshots.

## Switchover

Do this only after the preview matches the parity checklist and Matt says to cut over. Issue 12 is the code change. Everything else is Matt's.

Merging `static` to `main` stops Fly auto-deploys, because issue 01 already removed that workflow. The Fly app keeps serving its last release until it is destroyed. There is a single GitHub Pages site, so the production deploy replaces the preview. Do the settings and DNS in the same session as that deploy.

### Code, issue 12

Change `.github/workflows/pages.yml` so it runs on push to `main` only, with `SITE_BASE` empty, `NOINDEX` unset, and analytics enabled. `SITE_ORIGIN` stays `https://www.brophy.org`.

Do not add a `CNAME` file. For an Actions deploy, GitHub ignores it. The custom domain is a Pages setting.

Merge that PR to `static` only when `static` is ready to merge to `main`. After it merges, pushes to `static` no longer update the preview. Then merge `static` into `main`. That push publishes the production artifact.

### Matt, GitHub and DNS

Docs: [Managing a custom domain for your GitHub Pages site](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

1. Verify `brophy.org` for GitHub Pages before changing DNS, so another repo cannot claim it. [Verifying your custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).
2. In this repo's Pages settings, set the custom domain to `www.brophy.org` and save. Do this before changing DNS. Adding the domain at the DNS host first risks someone else serving that hostname.
3. At the DNS host, replace the Fly records for these names. Leave Fly's app running until step 6.
   - Apex `A`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Apex `AAAA`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.
   - `www` `CNAME`: `brophdawg11.github.io`. The value is the user site, not `brophdawg11.github.io/brophy.org`, and not the `*.pages.github.io` host shown in the settings UI.
   - No wildcard records.
4. With both the apex and `www` pointed at Pages, and the custom domain set to `www.brophy.org`, GitHub redirects `brophy.org` to `www.brophy.org`. `brophdawg11.github.io/brophy.org` will also redirect to the custom domain. The preview URL goes away here.
5. After the certificate exists, enable Enforce HTTPS. It can take up to 24 hours to become available. DNS can take that long as well.
6. Confirm `https://www.brophy.org/` and a post, a tag, the resume, and a fake URL (404). Confirm the apex redirects to www.
7. Destroy Fly app `brophy-org` (or scale it to zero, then destroy). Remove the `FLY_API_TOKEN` Actions secret.

Until step 3, Fly still answers `brophy.org`. The production artifact on `github.io` uses root-absolute links (`/posts/`), so the project URL looks broken in the gap between the `main` deploy and the custom domain. That gap should be this same session, not a day.

## Risks

- Remix 3's router and render APIs move. Implement against the installed `node_modules/remix` docs, not this plan's memory of them. The vendored crawler is the part that is not a public API; pin the copy we vendor and don't track docs `main` automatically.
- `SITE_BASE` has to cover routes, markdown URLs, the asset server's public URLs, and the favicon. One missed root-absolute path 404s on the project site and works on localhost.
- GitHub Pages' slash redirect is the compatibility story for old links. Confirm it on the preview (`/posts` to `/posts/`) and record the result in the prerender decision.
- The crawl fails the build when an internal link 404s. A typo in a post fails CI. External links are not checked.
- One Pages site. Preview and production cannot be up as different builds at the same time.
- Issue 12 stops preview updates as soon as it merges to `static`.
- Draft URLs that someone bookmarked will 404. That is the default above.
- Relative dates change to absolute dates. The tooltip date is the same information the live site already exposes.
- `old/` is large and will show up in searches. Tooling must exclude it. Agents must not import it.
- Bugbot only sees `.cursor/config/bugbot.yaml` from the PR's base. It will not review the PR that adds the file.

## Open questions

1. Canonical host. The plan uses `www.brophy.org` and lets the apex redirect. Say if you want the apex as the custom domain instead.
2. Analytics. The plan keeps `G-6VHREDE1NE` on the production build only. Say if it should be dropped.
3. Draft URLs. The plan does not publish them. Say if `view-model-props` and `vue-microfrontends` should stay reachable and unlisted.
4. Empty tag URLs. The plan 404s them. Say if any `/tag/:tag` should stay a 200 with an empty list.
5. RSS or a sitemap. The plan adds neither. The footer RSS link is already commented out.
6. brophbot. The mention workflow matches photos. The assignment automation that starts an agent has to include this repo if it is scoped to photos only.
7. Historical URLs outside this repo. Nothing in git or on the live site redirects `/blog` or date-based paths. Say if DNS or an older host still has some.
