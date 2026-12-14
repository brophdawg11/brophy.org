# 0011. Vector logo

## Status

Accepted.

## Superseded by

None.

## Context

The home logo is a 100×114 PNG drawn at 75×101, so the edges look jagged at 2x and 3x. Decision 0010 inverts that black PNG in dark mode with `filter: invert(1)`. The replacement glyph is one SVG path, filled with `currentColor`, with padding in the viewBox.

## Decision

The home page inlines that SVG in the same 75×101 box. `currentColor` follows the text color, and the invert filter is gone. The viewBox aspect ratio is preserved inside the box. Social cards still need a raster, so `app/images/public/logo.png` is a render of the same path, about 512px tall, dark on white. The favicon is `public/favicon.svg` (the same path, a tighter viewBox, and a `prefers-color-scheme` fill) with `public/favicon.ico` at 16, 32, and 48 as the fallback, plus `public/apple-touch-icon.png`.

## Alternatives

Keep the PNG and the invert filter. The new path would still be resampled into the box, and dark mode would keep the filter 0010 added.

A CSS mask of an external SVG. One file can follow `currentColor`, which is more machinery than inlining the path on the one element that draws it.

## Consequences

`app/actions/home-page.tsx` draws the logo. `app/logo.ts` holds the path. `app/actions/document.tsx` links the icons and still points the social image tags at the PNG. The prerender crawl fetches that image URL, because the page no longer has an `img` for it. `public/` holds the favicon files.
