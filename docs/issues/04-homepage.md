# 04. Build the homepage and site shell

## Context

First real page. Compare it with `https://www.brophy.org/`. The shell (document, header, footer) is part of the homepage, because that is what the live page is. Later issues render their content inside the same shell.

Read PLAN.md, "Standing rule", "Chrome around every page except playground", "Styles and assets", and "Defaults". Read `node_modules/remix/INDEX.md` for the router, `render()` middleware, and components. The installed guides win over this issue.

## Scope

- Replace the starter page with the homepage.
- `app/routes.ts`: a home route at `/`. Header links use `href()` for `/posts/` and `/resume/` even though those controllers do not exist yet. Unknown paths fall through to a plain 404 response. Issue 05 turns that into the HTML 404 file. Do not build posts or the resume here.
- A document component: `lang="en"`, charset, viewport, default title and description from PLAN.md's document-head list, and a favicon link to `/favicon.ico`.
- A layout component used by the home action: circle header (Home, Blog, Resume), main, circle footer (GitHub, Instagram, Twitter), credit lines, copyright year. External links are `<a target="_blank" rel="noopener noreferrer">`. Internal links are `<a href={routes...href()}>`.
- Footer copy, intentionally different from Fly: built with Remix, stored in `https://www.github.com/brophdawg11/brophy.org`, hosted on GitHub Pages, icons from Font Awesome via Fontello.
- Homepage content: logo `/images/logo.png` with the live alt text and dimensions, `h1` Matt Brophy, the two description paragraphs, Remix and Shopify links.
- Stylesheet asset with the reset, variables, system font, inlined icon font, circle links, page shell, and homepage rules needed to match the live page. Take the rules from `old/app/styles/app.css` and `old/app/styles/default.css`. Do not port the React components. Do not load PT Serif from a third party. It is not loaded today.
- Copy `old/public/favicon.ico` and `old/public/images/logo.png` into `public/`. Leave the other images for the issues that use them.
- `SITE_BASE` is empty in dev. Helpers that emit internal URLs go through the route map so issue 05 can prefix them.
- Client-side frame navigation. Keep the starter browser entry (`app/actions/public/entry.ts` calling `run()`) and the document's module script. Internal links are real `<a href>` values from the route map. After `run()` boots, a same-origin click fetches that page and swaps the top frame. It must not be a full document reload. Without JavaScript the same link still navigates. Do not use `remix/spa`. There is no server at runtime once the site is prerendered; this issue proves the runtime in `pnpm dev`, and issue 05 makes the same click fetch prerendered HTML under `SITE_BASE`.
- `pnpm dev` serves `/`. `/posts/` and `/resume/` may 404 until later issues. Header links still use `href()` for those paths.

## Out of scope

- Posts, tags, resume, prism CSS, post CSS, analytics, Open Graph beyond the default title and description, prerender, and Pages.
- Class-name parity. Visual parity is the bar.
- Publishing draft posts or linking RSS.

## Dependencies

Issue 03 merged to `static`. `pnpm check` exists.

## Acceptance criteria

- `pnpm check` exits 0.
- Side by side with `https://www.brophy.org/`, the homepage shows the same structure: icon header, centered logo and text, icon footer, four credit lines. Footer wording follows the scope above.
- Header and footer links go to the URLs in PLAN.md. External links open a new tab.
- Desktop screenshots in the PR: the homepage, with a one-line caption. Do not commit the image.
- No React, no React Router, no import from `old/`.
- A same-origin click between two pages that both exist swaps the frame in `pnpm dev` and does not reload the document. If only `/` exists, say so, and still show that the document includes the frame runtime (`run()` and the module script).
- This PR targets `static`.

## Manual steps

None.
