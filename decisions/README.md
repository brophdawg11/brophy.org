# Decisions

Append-only records of choices that are easy to undo in the wrong direction. Copy [`0000-template.md`](0000-template.md). Read one when the change touches that choice. Do not rewrite an accepted record; add a new one and set **Superseded by** on the old one.

| Record | Status |
| --- | --- |
| [0001](0001-remix-3-static-site.md) | Accepted. Remix 3 static site. The in-tree `old/` copy is superseded by 0008. |
| [0002](0002-agent-gate.md) | Accepted. One `pnpm check` gate. The lefthook pre-commit is superseded by 0007. |
| [0003](0003-keep-the-remix-skill.md) | Accepted. Keep the Remix skill. |
| [0004](0004-vendored-prerender.md) | Accepted. Vendored prerender writes `build/`. The `path/index.html` filepath is superseded by 0006. |
| [0005](0005-crawl-ignores-robots-meta.md) | Accepted. The prerender crawl ignores robots meta. |
| [0006](0006-slashless-pages.md) | Accepted. Page URLs have no trailing slash. |
| [0007](0007-dev-gates.md) | Accepted. Git hooks and Cursor hooks replace lefthook. CI stays the merge gate. |
| [0008](0008-drop-old-site.md) | Accepted. The previous site is the `rrv7-fly` tag. |
| [0009](0009-drop-site-base.md) | Accepted. No `SITE_BASE`. The site is served at the domain root. |
| [0010](0010-system-dark-mode.md) | Accepted. Dark mode follows the system setting. The logo invert is superseded by 0011. |
| [0011](0011-vector-logo.md) | Accepted. The home logo is an inline SVG. Social cards and the favicon fallback are rasters of that glyph. |
| [0012](0012-tag-pages-noindex.md) | Accepted. Tag pages are `noindex, follow`. |
