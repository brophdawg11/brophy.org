/** Canonical host. Production and the default are `https://www.brophy.org`. */
const siteOrigin = (process.env.SITE_ORIGIN ?? 'https://www.brophy.org').replace(/\/$/, '')

/** Absolute URL for a site path or an asset href. */
export function absoluteUrl(path: string): string {
  let normalized = path.startsWith('/') ? path : `/${path}`
  return `${siteOrigin}${normalized}`
}
