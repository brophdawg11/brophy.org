/**
 * Empty in dev, CI, and production. The Pages preview sets
 * `SITE_BASE=/brophy.org` (no trailing slash). Route patterns and public
 * file URLs both go through this so a click on the preview stays under
 * the project site's base path.
 */
export const siteBase = process.env.SITE_BASE ?? ''

/** Production origin. The Pages preview sets `SITE_ORIGIN=https://brophdawg11.github.io`. */
const siteOrigin = (process.env.SITE_ORIGIN ?? 'https://www.brophy.org').replace(/\/$/, '')

export function withBase(path: `/${string}`): string {
  return `${siteBase}${path}`
}

/** Public URL for a site path. Includes `SITE_BASE`, so the preview stays under `/brophy.org`. */
export function absoluteUrl(path: string): string {
  let normalized = path.startsWith('/') ? path : `/${path}`
  return `${siteOrigin}${siteBase}${normalized}`
}

/** Absolute URL for an href that already includes `SITE_BASE`, such as an asset URL. */
export function originUrl(href: string): string {
  return `${siteOrigin}${href}`
}

/** Drop `SITE_BASE` from a request pathname so `absoluteUrl` can add it back once. */
export function withoutBase(pathname: string): `/${string}` {
  let path = pathname
  if (siteBase && (path === siteBase || path.startsWith(`${siteBase}/`))) {
    path = path.slice(siteBase.length) || '/'
  }
  if (!path.startsWith('/')) path = `/${path}`
  if (isSitePath(path)) return path
  return '/'
}

function isSitePath(path: string): path is `/${string}` {
  return path.startsWith('/')
}
