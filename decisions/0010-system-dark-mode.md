# 0010. System dark mode

## Status

Accepted.

## Superseded by

The logo invert is superseded by [0011](0011-vector-logo.md). Dark mode still follows the system setting.

## Context

The site is light. A dark appearance has to follow the visitor's system setting and leave the light appearance as it is.

## Decision

Dark mode is a `screen` and `prefers-color-scheme: dark` override of the color custom properties, with `color-scheme: light dark` on `:root`. There is no toggle, script, or stored preference. Print keeps the light values. The home logo is a black glyph on a transparent background, so that same media query inverts it. Prism token colors are custom properties with a dark set that meets WCAG 2.2 AA.

## Alternatives

A theme toggle stored in `localStorage`. That adds a control and script the page does not need. The system setting is the preference.

A second logo file. One CSS filter covers the glyph that is already there.

A lighter panel behind code and quotes. The link orange then falls under 4.5:1 on that panel. Panels stay a step darker than the page, which is also how the light gray panels sit on white.

## Consequences

`app/styles/public/site.css` holds the palette, `color-scheme`, and the focus outline. `app/styles/public/markdown.css` holds code and Prism colors. The logo filter is on the home page image.
