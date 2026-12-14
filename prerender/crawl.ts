// Vendored from remix-run/remix a25228e9312d4cf416f0a75f8d63ef3cefcb0294 (docs/shared/prerender/crawl.ts).
import { parse } from './html-parser.ts'
import type { HTMLElement } from './html-parser.ts'
import type { RequestContext, Router } from 'remix/router'

const BASE_URL = 'http://localhost'

interface CrawlResult {
  pathname: string
  filepath: string
  response: Response
}

export interface CrawlOptions {
  paths?: string[]
  spider?: boolean
  concurrency?: number
}

export async function* crawl<T extends RequestContext<any, any>>(
  router: Router<T>,
  options: CrawlOptions = {},
): AsyncIterableIterator<CrawlResult> {
  let { paths = ['/'], spider = true, concurrency = 1 } = options

  let queue: string[] = []
  let visited = new Set<string>()
  let results: CrawlResult[] = []
  let active = 0
  let error: unknown

  let gate = Promise.withResolvers<void>()
  function bump() {
    let current = gate
    gate = Promise.withResolvers<void>()
    current.resolve()
  }

  enqueue(paths)

  while (true) {
    while (active < concurrency && queue.length > 0) {
      // fetchOne settles through `gate`. Awaiting it here would run the crawl one URL at a time.
      void fetchOne(queue.shift()!)
    }

    if (error) throw error
    if (results.length > 0) {
      yield results.shift()!
      continue
    }
    if (active === 0 && queue.length === 0) break

    // The gate resolves when any in-flight fetch finishes.
    // oxlint-disable-next-line no-await-in-loop
    await gate.promise
  }

  function enqueue(pathnames: string[]) {
    pathnames.forEach((p) => {
      if (!visited.has(p)) {
        visited.add(p)
        queue.push(p)
      }
    })
  }

  async function fetchOne(pathname: string) {
    active++
    try {
      let response = await router.fetch(new Request(`${BASE_URL}${pathname}`))

      if (isRedirect(response)) {
        let location = response.headers.get('Location')
        if (!location) {
          throw new Error(`Crawl failed: redirect has no Location header (${pathname})`)
        }

        results.push({
          pathname,
          filepath: htmlFilepath(pathname),
          response: createStaticRedirectResponse(location),
        })

        let redirectUrl = new URL(location, `${BASE_URL}${pathname}`)
        if (redirectUrl.origin === BASE_URL) {
          enqueue([redirectUrl.pathname])
        }
        return
      }

      if (!response.ok) {
        throw new Error(`Crawl failed: ${response.status} ${response.statusText} (${pathname})`)
      }

      let isHtml = response.headers.get('Content-Type')?.includes('text/html')

      if (isHtml) {
        let cloned = response.clone()
        results.push({
          pathname,
          filepath: htmlFilepath(pathname),
          response,
        })

        let dom = parse(await cloned.text())

        enqueue(extractAssetPaths(dom.elements, pathname))

        // robots noindex and nofollow are for search engines. The preview sets both, and the crawl still has to follow every internal link.
        if (spider) {
          enqueue(extractLinkPaths(dom.elements, pathname))
        }
      } else {
        results.push({ pathname, filepath: pathname, response })
      }
    } catch (e) {
      error = e
    } finally {
      active--
      bump()
    }
  }
}

/** `/` stays `index.html`. A slashless page is `posts.html`, which Pages serves at `/posts`. */
function htmlFilepath(pathname: string): string {
  if (pathname.endsWith('/')) return pathname.replace(/\/?$/, '/index.html')
  return `${pathname}.html`
}

function isRedirect(response: Response): boolean {
  return [301, 302, 303, 307, 308].includes(response.status)
}

function createStaticRedirectResponse(location: string): Response {
  let escapedLocation = escapeHtml(location)
  let html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="robots" content="noindex">
    <meta http-equiv="refresh" content="0; url=${escapedLocation}">
    <link rel="canonical" href="${escapedLocation}">
    <title>Redirecting…</title>
  </head>
  <body>
    <p>Redirecting to <a href="${escapedLocation}">${escapedLocation}</a>.</p>
  </body>
</html>`
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function extractAssetPaths(elements: HTMLElement[], baseUrl: string): string[] {
  let linkAttrs = elements
    .filter((el) => {
      if (el.name !== 'link') return false
      let rels = rel(el)
      return !rels.includes('nofollow')
    })
    .map((el) => el.getAttribute('href'))

  let srcAttrs = elements
    .filter((el) => (el.name === 'script' || el.name === 'img') && el.getAttribute('src'))
    .map((el) => el.getAttribute('src'))

  let linked = [...linkAttrs, ...srcAttrs]
    .filter((href): href is string => href != null)
    .filter((href) => !isNonNavigable(href))
    .filter(isRelativeUrl)
    .map((href) => resolveHref(href, baseUrl))

  // The home logo is inline, so the social image is only named on these meta tags.
  let socialImages = elements
    .filter((el) => el.name === 'meta' && isSocialImage(el.getAttribute('name')))
    .map((el) => socialImagePath(el.getAttribute('content')))

  return [...linked, ...socialImages].filter((href): href is string => href != null)
}

function isSocialImage(name: string | null): boolean {
  return name === 'image' || name === 'og:image' || name === 'twitter:image'
}

/** A root-absolute or absolute URL for a fingerprinted file under `/assets/`. */
function socialImagePath(href: string | null): string | null {
  if (!href || isNonNavigable(href)) return null
  let pathname = href.startsWith('/') ? href : null
  if (!pathname) {
    try {
      pathname = new URL(href).pathname
    } catch {
      return null
    }
  }
  return pathname.startsWith('/assets/') ? pathname : null
}

function extractLinkPaths(elements: HTMLElement[], baseUrl: string): string[] {
  return elements
    .filter(
      (el) =>
        !rel(el).includes('nofollow') &&
        (el.name === 'a' || (el.name === 'link' && rel(el).includes('alternate'))),
    )
    .map((el) => el.getAttribute('href'))
    .filter((href): href is string => href != null)
    .filter((href) => !isNonNavigable(href))
    .filter(isRelativeUrl)
    .map((href) => resolveHref(href, baseUrl))
    .filter((href): href is string => href != null)
}

function rel(el: HTMLElement) {
  return el.getAttribute('rel')?.split(/\s+/) || []
}

function isNonNavigable(href: string): boolean {
  return (
    href.startsWith('#') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('javascript:') ||
    href.startsWith('data:')
  )
}

function isRelativeUrl(href: string): boolean {
  return !href.startsWith('http://') && !href.startsWith('https://') && !href.startsWith('//')
}

function resolveHref(href: string, baseUrl: string): string | null {
  if (/^https?:\/\//.test(href) || href.startsWith('//')) {
    try {
      return new URL(href).pathname
    } catch {
      return null
    }
  }

  try {
    return new URL(href, `${BASE_URL}${baseUrl}`).pathname
  } catch {
    return null
  }
}
