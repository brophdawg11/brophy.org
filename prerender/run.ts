// Adapted from remix-run/remix a25228e9312d4cf416f0a75f8d63ef3cefcb0294
// (docs/shared/prerender/run.ts). Pagefind is not part of this site.
import * as fs from 'node:fs/promises'
import type { RequestContext, Router } from 'remix/router'

import { crawl } from './crawl.ts'
import type { CrawlOptions } from './crawl.ts'
import { writeResult } from './utils.ts'

export interface PrerenderOptions {
  outputDir: string
  publicDirs?: string[]
  paths?: string[]
  crawlOptions?: Omit<CrawlOptions, 'paths'>
  /** Removed from output paths. Left untouched inside the HTML. */
  siteBase?: string
  /** Fetched after the crawl. A 404 here must not fail the build. */
  notFoundPath?: string
  onFinally?: () => void | Promise<void>
}

export async function prerender<context extends RequestContext<any, any>>(
  router: Router<context>,
  options: PrerenderOptions,
): Promise<void> {
  let {
    outputDir,
    publicDirs = [],
    paths,
    crawlOptions,
    siteBase = '',
    notFoundPath,
    onFinally,
  } = options

  try {
    await Promise.all(
      publicDirs.map((publicDir) => fs.cp(publicDir, outputDir, { recursive: true })),
    )

    let concurrency = crawlOptions?.concurrency ?? 16
    let createdDirs = new Map<string, Promise<unknown>>()
    let pendingWrites = new Set<Promise<void>>()
    let writeError: unknown

    for await (let { pathname, filepath, response } of crawl(router, {
      ...crawlOptions,
      concurrency,
      paths,
    })) {
      if (writeError) break
      let write = writeResult(
        outputDir,
        pathname,
        stripSiteBase(filepath, siteBase),
        response,
        createdDirs,
      )
        .catch((error) => {
          writeError ??= error
        })
        .finally(() => {
          pendingWrites.delete(write)
        })
      pendingWrites.add(write)
      if (pendingWrites.size >= concurrency) {
        // Bound in-flight writes. Awaiting the whole set here would hide crawl failures until the end.
        // oxlint-disable-next-line no-await-in-loop
        await Promise.race(pendingWrites)
      }
    }

    await Promise.all(pendingWrites)
    if (writeError) throw writeError

    if (notFoundPath) {
      let response = await router.fetch(new Request(`http://localhost${notFoundPath}`))
      await writeResult(outputDir, notFoundPath, '/404.html', response, createdDirs)
    }
  } finally {
    await onFinally?.()
  }
}

function stripSiteBase(filepath: string, siteBase: string): string {
  if (!siteBase) return filepath
  if (filepath === siteBase) return '/'
  if (filepath.startsWith(`${siteBase}/`)) return filepath.slice(siteBase.length)
  return filepath
}
