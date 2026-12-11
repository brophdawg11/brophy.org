/**
 * Empty in dev, CI, and production. The Pages preview sets
 * `SITE_BASE=/brophy.org` (no trailing slash). Route patterns and public
 * file URLs both go through this so a click on the preview stays under
 * the project site's base path.
 */
export const siteBase = process.env.SITE_BASE ?? ''

/** Production origin. The Pages preview sets `SITE_ORIGIN=https://brophdawg11.github.io`. */
export const siteOrigin = (process.env.SITE_ORIGIN ?? 'https://www.brophy.org').replace(/\/$/, '')

export function withBase(path: `/${string}`): string {
  return `${siteBase}${path}`
}
