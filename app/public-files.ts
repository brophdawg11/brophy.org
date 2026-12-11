import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import { openLazyFile } from 'remix/fs'
import type { Middleware } from 'remix/router'
import { createFileResponse } from 'remix/response/file'

import { siteBase } from './site-base.ts'

const publicDir = path.resolve('public')

/**
 * Serves `public/` at `/` in dev and at `SITE_BASE` in the preview build.
 * `staticFiles` has no mount prefix, and the asset server's `basePath` does
 * not cover favicon, stylesheet, or image URLs.
 */
export function publicFiles(): Middleware {
  return async (context, next) => {
    if (context.method !== 'GET' && context.method !== 'HEAD') return next()

    let pathname = stripBase(context.url.pathname)
    if (!pathname || pathname.endsWith('/')) return next()

    let relative = pathname.slice(1)
    if (relative.includes('\0') || relative.split('/').includes('..')) return next()

    let filePath = path.resolve(publicDir, relative)
    if (filePath !== publicDir && !filePath.startsWith(`${publicDir}${path.sep}`)) return next()

    try {
      let stat = await fs.stat(filePath)
      if (!stat.isFile()) return next()
    } catch {
      return next()
    }

    return createFileResponse(openLazyFile(filePath), context.request)
  }
}

function stripBase(pathname: string): string | undefined {
  if (!siteBase) return pathname
  if (pathname === siteBase) return '/'
  if (!pathname.startsWith(`${siteBase}/`)) return undefined
  return pathname.slice(siteBase.length)
}
